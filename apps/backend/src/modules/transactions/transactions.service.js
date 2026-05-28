const { prisma } = require('../../config/database');
const { AppError } = require('../../middleware/error');
const { getPagination, paginationMeta } = require('../../utils/pagination');

const getTransactions = async (userId, query) => {
  const { page, limit, skip } = getPagination(query.page, query.limit);
  const { type, categoryId, startDate, endDate, search, sortBy = 'date', sortOrder = 'desc', tagId } = query;

  const where = {
    userId,
    ...(type && { type }),
    ...(categoryId && { categoryId }),
    ...(tagId && { tags: { some: { tagId } } }),
    ...(startDate || endDate ? {
      date: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      },
    } : {}),
    ...(search && { note: { contains: search, mode: 'insensitive' } }),
  };

  const [data, total] = await Promise.all([
    prisma.transaction.findMany({
      where, skip, take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: { category: true, tags: { include: { tag: true } } },
    }),
    prisma.transaction.count({ where }),
  ]);

  return { data, meta: paginationMeta(total, page, limit) };
};

const createTransaction = async (userId, body) => {
  const { tags = [], ...rest } = body;
  return prisma.transaction.create({
    data: {
      ...rest,
      userId,
      date: new Date(rest.date),
      tags: tags.length > 0 ? {
        create: tags.map((tagId) => ({ tag: { connect: { id: tagId } } })),
      } : undefined,
    },
    include: { category: true, tags: { include: { tag: true } } },
  });
};

const updateTransaction = async (userId, id, body) => {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!transaction) throw new AppError('Transaction not found', 404);

  const { tags, ...rest } = body;
  if (tags !== undefined) {
    await prisma.transactionTag.deleteMany({ where: { transactionId: id } });
  }

  return prisma.transaction.update({
    where: { id },
    data: {
      ...rest,
      ...(rest.date && { date: new Date(rest.date) }),
      ...(tags !== undefined && tags.length > 0 ? {
        tags: { create: tags.map((tagId) => ({ tag: { connect: { id: tagId } } })) },
      } : {}),
    },
    include: { category: true, tags: { include: { tag: true } } },
  });
};

const deleteTransaction = async (userId, id) => {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!transaction) throw new AppError('Transaction not found', 404);
  await prisma.transaction.delete({ where: { id } });
};

const uploadReceipt = async (userId, id, fileUrl) => {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!transaction) throw new AppError('Transaction not found', 404);
  return prisma.transaction.update({ where: { id }, data: { receiptUrl: fileUrl } });
};

module.exports = { getTransactions, createTransaction, updateTransaction, deleteTransaction, uploadReceipt };

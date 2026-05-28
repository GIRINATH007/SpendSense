const { prisma } = require('../../config/database');
const { AppError } = require('../../middleware/error');

const getAll = async (userId, month, year) => {
  const where = { userId };
  if (month) where.month = parseInt(month);
  if (year) where.year = parseInt(year);
  return prisma.budget.findMany({ where, include: { category: true }, orderBy: { createdAt: 'desc' } });
};

const create = async (userId, data) => {
  const { categoryId, amount, month, year } = data;
  const existing = await prisma.budget.findFirst({ where: { userId, categoryId: categoryId || null, month, year } });
  if (existing) throw new AppError('Budget for this category/month already exists', 409);
  return prisma.budget.create({ data: { userId, categoryId, amount, month, year }, include: { category: true } });
};

const update = async (userId, id, data) => {
  const budget = await prisma.budget.findFirst({ where: { id, userId } });
  if (!budget) throw new AppError('Budget not found', 404);
  return prisma.budget.update({ where: { id }, data, include: { category: true } });
};

const remove = async (userId, id) => {
  const budget = await prisma.budget.findFirst({ where: { id, userId } });
  if (!budget) throw new AppError('Budget not found', 404);
  await prisma.budget.delete({ where: { id } });
};

// Get budget with spending for current month
const getBudgetWithSpending = async (userId, month, year) => {
  const budgets = await getAll(userId, month, year);
  const results = await Promise.all(budgets.map(async (budget) => {
    const spent = await prisma.transaction.aggregate({
      where: {
        userId,
        type: 'EXPENSE',
        categoryId: budget.categoryId,
        date: {
          gte: new Date(year, month - 1, 1),
          lte: new Date(year, month, 0, 23, 59, 59),
        },
      },
      _sum: { amount: true },
    });
    const spentAmount = spent._sum.amount || 0;
    const remaining = budget.amount - spentAmount;
    const percentage = Math.min(100, Math.round((spentAmount / budget.amount) * 100));
    return { ...budget, spentAmount, remaining, percentage, isOverBudget: spentAmount > budget.amount };
  }));
  return results;
};

module.exports = { getAll, create, update, remove, getBudgetWithSpending };

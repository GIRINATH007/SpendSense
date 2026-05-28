const { prisma } = require('../../config/database');
const { AppError } = require('../../middleware/error');

const getAll = async (userId) =>
  prisma.category.findMany({ where: { userId }, orderBy: { name: 'asc' } });

const create = async (userId, data) => {
  const existing = await prisma.category.findFirst({ where: { userId, name: data.name } });
  if (existing) throw new AppError('Category with this name already exists', 409);
  return prisma.category.create({ data: { ...data, userId } });
};

const update = async (userId, id, data) => {
  const cat = await prisma.category.findFirst({ where: { id, userId } });
  if (!cat) throw new AppError('Category not found', 404);
  return prisma.category.update({ where: { id }, data });
};

const remove = async (userId, id) => {
  const cat = await prisma.category.findFirst({ where: { id, userId } });
  if (!cat) throw new AppError('Category not found', 404);
  await prisma.category.delete({ where: { id } });
};

module.exports = { getAll, create, update, remove };

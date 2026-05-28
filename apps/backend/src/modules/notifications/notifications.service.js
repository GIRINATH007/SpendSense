const { prisma } = require('../../config/database');

const getAll = async (userId) =>
  prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });

const markRead = async (userId, id) =>
  prisma.notification.updateMany({ where: { id, userId }, data: { read: true } });

const markAllRead = async (userId) =>
  prisma.notification.updateMany({ where: { userId }, data: { read: true } });

const create = async (userId, { title, message, type = 'info' }) =>
  prisma.notification.create({ data: { userId, title, message, type } });

module.exports = { getAll, markRead, markAllRead, create };

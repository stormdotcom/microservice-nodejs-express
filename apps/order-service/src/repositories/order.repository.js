/** Order persistence */
const { prisma } = require('./prisma');

async function create(data) {
  return prisma.order.create({ data });
}

async function findByIdForUser(id, userId) {
  return prisma.order.findFirst({ where: { id, userId } });
}

async function listForUser(userId) {
  return prisma.order.findMany({ where: { userId }, orderBy: { scheduledAt: 'desc' } });
}

module.exports = { create, findByIdForUser, listForUser };

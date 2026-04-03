/** Dealer DB access */
const { prisma } = require('./prisma');

async function findById(id) {
  return prisma.dealer.findUnique({ where: { id } });
}

async function listActive() {
  return prisma.dealer.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
}

module.exports = { findById, listActive };

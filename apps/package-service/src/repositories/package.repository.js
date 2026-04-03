/**
 * Package persistence layer.
 */
const { prisma } = require('./prisma');

async function findById(id) {
  return prisma.package.findUnique({ where: { id } });
}

async function listActive() {
  return prisma.package.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
}

async function create(data) {
  return prisma.package.create({ data });
}

module.exports = { findById, listActive, create };

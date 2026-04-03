/** Campaign persistence */
const { prisma } = require('./prisma');

async function findByCode(code) {
  return prisma.campaign.findUnique({ where: { code: code.trim().toUpperCase() } });
}

module.exports = { findByCode };

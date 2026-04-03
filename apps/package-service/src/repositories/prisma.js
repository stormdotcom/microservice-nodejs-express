/**
 * Prisma client singleton for package-service.
 */
const { PrismaClient } = require('../../../../.prisma-clients/package-service');
module.exports = { prisma: new PrismaClient() };

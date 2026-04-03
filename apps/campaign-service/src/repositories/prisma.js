const { PrismaClient } = require('../../../../.prisma-clients/campaign-service');
module.exports = { prisma: new PrismaClient() };

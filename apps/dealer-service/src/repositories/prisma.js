const { PrismaClient } = require('../../../../.prisma-clients/dealer-service');
module.exports = { prisma: new PrismaClient() };

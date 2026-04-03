const { PrismaClient } = require('../../../../.prisma-clients/order-service');
module.exports = { prisma: new PrismaClient() };

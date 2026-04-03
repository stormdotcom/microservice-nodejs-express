/**
 * Single PrismaClient instance per Node process (connection pool).
 */
const { PrismaClient } = require('../../../../.prisma-clients/user-service');

const prisma = new PrismaClient();

module.exports = { prisma };

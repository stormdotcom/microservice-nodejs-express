/**
 * All User persistence via Prisma — no business rules here.
 */
const { prisma } = require('./prisma');

const publicSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

async function findByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

async function findById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: publicSelect,
  });
}

async function create(data) {
  return prisma.user.create({
    data,
    select: publicSelect,
  });
}

async function update(id, data) {
  return prisma.user.update({
    where: { id },
    data,
    select: publicSelect,
  });
}

async function softDelete(id) {
  return prisma.user.update({
    where: { id },
    data: { isActive: false },
    select: publicSelect,
  });
}

async function saveResetToken(userId, hashedToken, expiresAt) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      passwordResetToken: hashedToken,
      passwordResetExpires: expiresAt,
    },
  });
}

async function findByResetToken(hashedToken) {
  const now = new Date();
  return prisma.user.findFirst({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpires: { gt: now },
    },
  });
}

async function clearResetToken(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });
}

async function listUsers() {
  return prisma.user.findMany({
    where: { isActive: true },
    select: publicSelect,
    orderBy: { createdAt: 'desc' },
  });
}

async function findByIdWithSecrets(id) {
  return prisma.user.findUnique({ where: { id } });
}

module.exports = {
  findByEmail,
  findById,
  create,
  update,
  softDelete,
  saveResetToken,
  findByResetToken,
  clearResetToken,
  listUsers,
  findByIdWithSecrets,
  publicSelect,
};

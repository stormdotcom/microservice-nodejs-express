/**
 * User domain logic: registration, auth, profile, password reset orchestration.
 */
const { AppError } = require('@car-spa/shared-errors');
const { logger } = require('../config/logger');
const { loadEnv } = require('../config/env');
const userRepository = require('../repositories/user.repository');
const { hashPassword, comparePassword } = require('../utils/password.util');
const { generateToken } = require('../utils/jwt.util');
const { generateResetToken, hashToken } = require('../utils/token.util');
const { sendPasswordResetEmail } = require('../utils/mailer.util');

async function register(data) {
  const existing = await userRepository.findByEmail(data.email);
  if (existing) {
    throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');
  }
  const hashed = await hashPassword(data.password);
  const user = await userRepository.create({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    password: hashed,
  });
  logger.info('User registered', { userId: user.id, email: user.email });
  return user;
}

async function login(email, password) {
  const user = await userRepository.findByEmail(email);
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  const ok = await comparePassword(password, user.password);
  if (!ok) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  const token = generateToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  });
  return { token, user: await userRepository.findById(user.id) };
}

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user || !user.isActive) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return user;
}

async function updateProfile(userId, data) {
  await getProfile(userId);
  const payload = {};
  if (data.name !== undefined) {
    payload.name = data.name;
  }
  if (data.phone !== undefined) {
    payload.phone = data.phone || null;
  }
  return userRepository.update(userId, payload);
}

async function forgotPassword(email) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    logger.info('Password reset requested for unregistered address');
    return;
  }
  const { rawToken, hashedToken } = generateResetToken();
  const { resetTokenExpiresMinutes, appBaseUrl } = loadEnv();
  const expiresAt = new Date(Date.now() + resetTokenExpiresMinutes * 60 * 1000);
  await userRepository.saveResetToken(user.id, hashedToken, expiresAt);
  const resetUrl = `${appBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  try {
    await sendPasswordResetEmail(user.email, resetUrl);
  } catch (err) {
    await userRepository.clearResetToken(user.id);
    throw new AppError('Unable to send reset email', 503, 'EMAIL_UNAVAILABLE');
  }
  logger.info('Password reset requested for email', { email: user.email });
}

async function resetPassword(rawToken, newPassword) {
  const hashedIncoming = hashToken(rawToken);
  const user = await userRepository.findByResetToken(hashedIncoming);
  if (!user) {
    logger.warn('Password reset attempt with invalid or expired token');
    throw new AppError('Token invalid or expired', 400, 'INVALID_RESET_TOKEN');
  }
  const newHash = await hashPassword(newPassword);
  await userRepository.update(user.id, { password: newHash });
  await userRepository.clearResetToken(user.id);
  const token = generateToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  });
  logger.info('Password reset completed', { userId: user.id });
  return { token, user: await userRepository.findById(user.id) };
}

async function getUserByIdForAdmin(targetId) {
  const user = await userRepository.findById(targetId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return user;
}

async function listUsersForAdmin() {
  return userRepository.listUsers();
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  getUserByIdForAdmin,
  listUsersForAdmin,
};

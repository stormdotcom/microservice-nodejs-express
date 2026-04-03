/**
 * Verifies JWT at the gateway and exposes req.user for rate limiting and logging.
 */
const jwt = require('jsonwebtoken');
const { AppError } = require('@car-spa/shared-errors');
const { loadEnv } = require('../config/env');

function verifyJwt(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, loadEnv().jwtSecret);
    req.user = { userId: payload.userId, role: payload.role, email: payload.email };
    return next();
  } catch (err) {
    return next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
  }
}

module.exports = { verifyJwt };

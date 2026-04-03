/**
 * Verifies JWT so orders are tied to authenticated user.
 */
const jwt = require('jsonwebtoken');
const { AppError } = require('@car-spa/shared-errors');
const { loadEnv } = require('../config/env');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, loadEnv().jwtSecret);
    req.user = { userId: decoded.userId, role: decoded.role, email: decoded.email };
    return next();
  } catch (err) {
    return next(new AppError('Invalid or expired token', 401, 'INVALID_TOKEN'));
  }
}

module.exports = { authenticate };

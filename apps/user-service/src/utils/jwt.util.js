/**
 * JWT helpers: sign with userId, role, email only — never passwords or reset secrets.
 */
const jwt = require('jsonwebtoken');
const { loadEnv } = require('../config/env');

let cachedEnv;
function env() {
  if (!cachedEnv) {
    cachedEnv = loadEnv();
  }
  return cachedEnv;
}

function generateToken(payload) {
  const { jwtSecret, jwtExpiresIn } = env();
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      email: payload.email,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

function verifyToken(token) {
  const { jwtSecret } = env();
  return jwt.verify(token, jwtSecret);
}

module.exports = { generateToken, verifyToken };

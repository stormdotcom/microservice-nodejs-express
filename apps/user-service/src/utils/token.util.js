/**
 * Password reset tokens: random raw token for email link; SHA-256 hash persisted in DB.
 */
const crypto = require('crypto');

function generateResetToken() {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(rawToken);
  return { rawToken, hashedToken };
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken, 'utf8').digest('hex');
}

module.exports = { generateResetToken, hashToken };

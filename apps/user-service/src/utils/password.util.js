/**
 * Argon2id password hashing (memory-hard; preferred over bcrypt for new systems).
 */
const argon2 = require('argon2');

const hashOptions = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
};

async function hashPassword(plain) {
  return argon2.hash(plain, hashOptions);
}

async function comparePassword(plain, hash) {
  if (typeof hash !== 'string' || !hash.startsWith('$argon2')) {
    return false;
  }
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

module.exports = { hashPassword, comparePassword, hashOptions };

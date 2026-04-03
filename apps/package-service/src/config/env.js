/**
 * package-service environment: PORT and DATABASE_URL required.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

let cached;

function loadEnv() {
  if (cached) {
    return cached;
  }
  const need = ['PORT', 'DATABASE_URL'];
  const missing = need.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing env: ${missing.join(', ')}`);
  }
  cached = {
    port: Number(process.env.PORT),
    databaseUrl: process.env.DATABASE_URL,
    nodeEnv: process.env.NODE_ENV || 'development',
  };
  return cached;
}

module.exports = { loadEnv };

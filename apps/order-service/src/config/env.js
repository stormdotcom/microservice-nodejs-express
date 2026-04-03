/**
 * order-service: DB, downstream URLs, JWT secret for auth middleware.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

let cached;

function loadEnv() {
  if (cached) return cached;
  const keys = [
    'PORT',
    'DATABASE_URL',
    'JWT_SECRET',
    'PACKAGE_SERVICE_URL',
    'DEALER_SERVICE_URL',
    'CAMPAIGN_SERVICE_URL',
  ];
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing env: ${missing.join(', ')}`);
  }
  cached = {
    port: Number(process.env.PORT),
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    packageServiceUrl: process.env.PACKAGE_SERVICE_URL.replace(/\/$/, ''),
    dealerServiceUrl: process.env.DEALER_SERVICE_URL.replace(/\/$/, ''),
    campaignServiceUrl: process.env.CAMPAIGN_SERVICE_URL.replace(/\/$/, ''),
  };
  return cached;
}

module.exports = { loadEnv };

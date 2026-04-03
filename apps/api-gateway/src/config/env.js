/**
 * api-gateway: upstream service URLs and JWT secret for optional verification at the edge.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

let cached;

function loadEnv() {
  if (cached) return cached;
  const keys = [
    'PORT',
    'JWT_SECRET',
    'USER_SERVICE_URL',
    'ORDER_SERVICE_URL',
    'PACKAGE_SERVICE_URL',
    'CAMPAIGN_SERVICE_URL',
    'DEALER_SERVICE_URL',
  ];
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing env: ${missing.join(', ')}`);
  }
  cached = {
    port: Number(process.env.PORT),
    jwtSecret: process.env.JWT_SECRET,
    userServiceUrl: process.env.USER_SERVICE_URL.replace(/\/$/, ''),
    orderServiceUrl: process.env.ORDER_SERVICE_URL.replace(/\/$/, ''),
    packageServiceUrl: process.env.PACKAGE_SERVICE_URL.replace(/\/$/, ''),
    campaignServiceUrl: process.env.CAMPAIGN_SERVICE_URL.replace(/\/$/, ''),
    dealerServiceUrl: process.env.DEALER_SERVICE_URL.replace(/\/$/, ''),
  };
  return cached;
}

module.exports = { loadEnv };

/**
 * Central environment configuration: validate required vars at startup; fail fast on misconfiguration.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const required = [
  'PORT',
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'RESET_TOKEN_EXPIRES_MINUTES',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'EMAIL_FROM',
  'APP_BASE_URL',
];

let cachedConfig;

function loadEnv() {
  if (cachedConfig) {
    return cachedConfig;
  }
  const missing = required.filter((key) => !process.env[key] || String(process.env[key]).trim() === '');
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  cachedConfig = {
    port: Number(process.env.PORT),
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN,
    resetTokenExpiresMinutes: Number(process.env.RESET_TOKEN_EXPIRES_MINUTES),
    smtp: {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    emailFrom: process.env.EMAIL_FROM,
    appBaseUrl: process.env.APP_BASE_URL.replace(/\/$/, ''),
    nodeEnv: process.env.NODE_ENV || 'development',
  };
  return cachedConfig;
}

module.exports = { loadEnv, required };

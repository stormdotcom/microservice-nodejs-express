/**
 * Winston logger factory: one logger per service name, console in dev, files in prod.
 * Callers must never pass passwords or tokens in log metadata; redactMeta guards common keys.
 */
const winston = require('winston');
const path = require('path');

const REDACT_KEYS = new Set([
  'password',
  'newpassword',
  'confirmpassword',
  'token',
  'resettoken',
  'authorization',
  'cookie',
  'smtppass',
]);

function redactMeta(meta) {
  if (!meta || typeof meta !== 'object') {
    return meta;
  }
  const out = { ...meta };
  for (const key of Object.keys(out)) {
    const lower = key.toLowerCase();
    if (REDACT_KEYS.has(lower) || lower.includes('password') || lower.includes('token')) {
      out[key] = '[REDACTED]';
    }
  }
  return out;
}

/**
 * @param {string} serviceName - Shown on every log line for tracing.
 * @returns {import('winston').Logger}
 */
function createLogger(serviceName) {
  const isProd = process.env.NODE_ENV === 'production';
  const lineFormat = winston.format.printf(({ level, message, timestamp, stack, ...rest }) => {
    const extra = Object.keys(rest).length ? ` ${JSON.stringify(redactMeta(rest))}` : '';
    return `${timestamp} [${serviceName}] ${level}: ${stack || message}${extra}`;
  });

  const transports = [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        lineFormat
      ),
    }),
  ];

  if (isProd) {
    const logDir = process.env.LOG_DIR || path.join(process.cwd(), 'logs');
    const fileFormat = winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      lineFormat
    );
    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, 'error.log'),
        level: 'error',
        format: fileFormat,
      }),
      new winston.transports.File({
        filename: path.join(logDir, 'combined.log'),
        format: fileFormat,
      })
    );
  }

  return winston.createLogger({
    level: process.env.LOG_LEVEL || (isProd ? 'info' : 'debug'),
    transports,
  });
}

module.exports = { createLogger, redactMeta };

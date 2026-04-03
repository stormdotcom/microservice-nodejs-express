/**
 * Morgan HTTP access logs streamed into Winston (no console.log).
 */
const morgan = require('morgan');

morgan.token('req-id', (req) => req.requestId || '-');
morgan.token('user-id', (req) => (req.user && req.user.userId ? req.user.userId : '-'));

/**
 * @param {import('winston').Logger} winstonLogger
 * @param {{ variant?: 'default' | 'gateway' }} [options]
 */
function createHttpLogger(winstonLogger, options = {}) {
  const variant = options.variant || 'default';
  const isProd = process.env.NODE_ENV === 'production';
  const stream = {
    write: (line) => winstonLogger.info(line.trim()),
  };

  if (variant === 'gateway') {
    const fmt = isProd
      ? ':remote-addr :method :url :status :res[content-length] :response-time ms req-id=:req-id user=:user-id'
      : ':method :url :status :response-time ms req-id=:req-id user=:user-id';
    return morgan(fmt, { stream });
  }

  return morgan(isProd ? 'combined' : 'dev', { stream });
}

module.exports = { createHttpLogger };

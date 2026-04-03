/**
 * Express error middleware (4 arguments). Normalizes all errors into one JSON shape.
 */
const { AppError } = require('./AppError');

/**
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isDev = process.env.NODE_ENV === 'development';
  let statusCode = 500;
  let message = 'Internal server error';
  let code = 'INTERNAL_ERROR';
  let stack = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;
    if (isDev) {
      stack = err.stack;
    }
  } else {
    // Programming or unknown errors: do not leak details in production
    if (isDev) {
      message = err.message || message;
      stack = err.stack;
    }
  }

  const body = {
    success: false,
    message,
    code,
  };
  if (isDev && stack) {
    body.stack = stack;
  }

  return res.status(statusCode).json(body);
}

module.exports = { errorHandler };

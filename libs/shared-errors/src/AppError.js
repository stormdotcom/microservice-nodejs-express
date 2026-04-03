/**
 * Custom operational error: carries HTTP status and a stable error code for clients.
 * Operational errors are expected (validation, not found); programming errors are bugs.
 */
class AppError extends Error {
  /**
   * @param {string} message - Human-readable message (safe for clients).
   * @param {number} statusCode - HTTP status (e.g. 400, 404).
   * @param {string} [code='APP_ERROR'] - Machine-readable code for clients.
   * @param {boolean} [isOperational=true] - If false, treated as unexpected bug.
   * @param {object} [context={}] - Additional context for the error.
   */
  constructor(message, statusCode, code = 'APP_ERROR', isOperational = true, context = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    this.context = context;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };

/**
 * Shared error types and Express error middleware for all Car Spa services.
 */
const { AppError } = require('./AppError');
const { errorHandler } = require('./errorHandler');

module.exports = { AppError, errorHandler };

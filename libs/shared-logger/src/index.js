/**
 * Shared Winston logger factory for Car Spa services.
 */
const { createLogger, redactMeta } = require('./logger');

module.exports = { createLogger, redactMeta };

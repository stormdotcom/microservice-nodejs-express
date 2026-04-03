/**
 * Service-scoped Winston logger using shared factory.
 */
const { createLogger } = require('@car-spa/shared-logger');

const logger = createLogger('user-service');

module.exports = { logger };

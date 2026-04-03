/**
 * Axios clients for package, dealer, and campaign services.
 */
const { createHttpClient } = require('@car-spa/shared-http');
const { loadEnv } = require('./env');

function buildClients() {
  const e = loadEnv();
  return {
    packageClient: createHttpClient({
      baseURL: e.packageServiceUrl,
      serviceName: 'order-service',
    }),
    dealerClient: createHttpClient({
      baseURL: e.dealerServiceUrl,
      serviceName: 'order-service',
    }),
    campaignClient: createHttpClient({
      baseURL: e.campaignServiceUrl,
      serviceName: 'order-service',
    }),
  };
}

module.exports = { buildClients };

/**
 * Axios factory for service-to-service HTTP: timeout, identity header, retries on 500/503.
 */
const axios = require('axios');

const DEFAULT_TIMEOUT_MS = 5000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {object} options
 * @param {string} options.baseURL - Downstream service root URL.
 * @param {string} options.serviceName - Sent as X-Service-Name for tracing.
 * @param {number} [options.timeoutMs=5000] - Hard cap avoids hung requests tying up threads.
 * @returns {import('axios').AxiosInstance}
 */
function createHttpClient({ baseURL, serviceName, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const client = axios.create({
    baseURL,
    timeout: timeoutMs,
    validateStatus: () => true,
  });

  client.interceptors.request.use((config) => {
    config.headers = config.headers || {};
    config.headers['X-Service-Name'] = serviceName;
    return config;
  });

  client.interceptors.response.use(
    async (response) => {
      const status = response.status;
      if (status === 500 || status === 503) {
        const config = response.config;
        config.__retryCount = config.__retryCount || 0;
        if (config.__retryCount < 2) {
          config.__retryCount += 1;
          await sleep(300 * config.__retryCount);
          return client(config);
        }
      }
      return response;
    },
    (error) => Promise.reject(error)
  );

  return client;
}

module.exports = { createHttpClient, DEFAULT_TIMEOUT_MS };

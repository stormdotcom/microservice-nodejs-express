/**
 * api-gateway: single public entry; proxies to domain services with rate limits and JWT at edge.
 */
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { loadEnv } = require('./config/env');
const { logger } = require('./config/logger');
const { errorHandler } = require('@car-spa/shared-errors');
const { createHttpLogger } = require('@car-spa/shared-morgan');
const { requestIdMiddleware } = require('./middleware/requestId.middleware');
const { verifyJwt } = require('./middleware/gatewayAuth.middleware');

loadEnv();
const env = loadEnv();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    credentials: true,
  })
);
// Do not parse JSON globally — the proxy must forward the raw request body to upstream services.
app.use(mongoSanitize());
app.use(requestIdMiddleware);
app.use(createHttpLogger(logger, { variant: 'gateway' }));

const globalLimiter = rateLimit({ // improve: move to different file
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalLimiter);

// 15 minutes, 10 requests
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// 15 minutes, 300 requests per user
const perUserLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? req.user.userId : req.ip),
});

function proxyOpts(target) {
  return {
    target,
    changeOrigin: true,
    onProxyReq(proxyReq, req) {
      if (req.requestId) {
        proxyReq.setHeader('X-Request-Id', req.requestId);
      }
    },
    onError(err, req, res) {
      logger.error('Proxy error', { err: err.message, url: req.url });
      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          message: 'Upstream service unavailable',
          code: 'BAD_GATEWAY',
        });
      }
    },
  };
}

function authRateLimitGate(req, res, next) {
  const p = req.path || '/';
  if (['/register', '/login', '/forgot-password'].includes(p)) {
    return authLimiter(req, res, next);
  }
  return next();
}

app.get('/health', (req, res) => {
  res.json({ success: true, service: 'api-gateway' });
});

app.use(
  '/auth',
  authRateLimitGate,
  createProxyMiddleware(proxyOpts(env.userServiceUrl))
);

app.use(
  '/users',
  verifyJwt,
  perUserLimiter,
  createProxyMiddleware(proxyOpts(env.userServiceUrl))
);

app.use('/packages', createProxyMiddleware(proxyOpts(env.packageServiceUrl)));

app.use('/dealers', createProxyMiddleware(proxyOpts(env.dealerServiceUrl)));

app.use('/campaigns', createProxyMiddleware(proxyOpts(env.campaignServiceUrl)));

app.use(
  '/orders',
  verifyJwt,
  perUserLimiter,
  createProxyMiddleware(proxyOpts(env.orderServiceUrl))
);

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => logger.info(`api-gateway listening on ${env.port}`));
}

module.exports = { app };

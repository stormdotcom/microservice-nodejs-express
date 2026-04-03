/**
 * user-service Express application: middleware chain, routes, process-level error hooks.
 */
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const { loadEnv } = require('./config/env');
const { logger } = require('./config/logger');
const { errorHandler } = require('@car-spa/shared-errors');
const { createHttpLogger } = require('@car-spa/shared-morgan');
const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');

loadEnv();

process.on('uncaughtException', (err) => {
  logger.error('uncaughtException', { err: err.message, stack: err.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('unhandledRejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
  process.exit(1);
});

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

app.use(createHttpLogger(logger));

app.get('/health', (req, res) => {
  res.json({ success: true, service: 'user-service' });
});

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);

app.use(errorHandler);

function startServer() {
  const { port } = loadEnv();
  app.listen(port, () => {
    logger.info(`user-service listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };

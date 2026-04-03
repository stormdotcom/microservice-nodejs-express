/**
 * package-service Express app.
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
const packageRoutes = require('./routes/package.routes');

loadEnv();

const app = express();
app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json());
app.use(mongoSanitize());
app.use(
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false })
);
app.use(createHttpLogger(logger));

app.get('/health', (req, res) => res.json({ success: true, service: 'package-service' }));
app.use('/packages', packageRoutes);
app.use(errorHandler);

if (require.main === module) {
  const { port } = loadEnv();
  app.listen(port, () => logger.info(`package-service on ${port}`));
}

module.exports = { app };

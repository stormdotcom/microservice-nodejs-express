/**
 * Reusable Joi fragments for email, phone, UUID-like ids across services.
 */
const Joi = require('joi');

const email = Joi.string().email().lowercase().trim().max(320);

const phone = Joi.string()
  .trim()
  .pattern(/^\+?[0-9\s\-()]{7,20}$/)
  .messages({ 'string.pattern.base': 'Phone must be a valid format' });

const uuidString = Joi.string().uuid({ version: 'uuidv4' });

module.exports = { email, phone, uuidString };

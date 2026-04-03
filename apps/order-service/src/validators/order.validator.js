/** Joi schemas for creating orders */
const Joi = require('joi');
const { uuidString } = require('@car-spa/shared-validators');

const createOrderSchema = Joi.object({
  dealerId: uuidString.required(),
  packageId: uuidString.required(),
  campaignCode: Joi.string().trim().uppercase().optional().allow(null, ''),
  scheduledAt: Joi.date().iso().greater('now').required(),
  notes: Joi.string().trim().max(2000).optional().allow(null, ''),
});

module.exports = { createOrderSchema };

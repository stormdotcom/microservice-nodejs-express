/**
 * Joi schemas for user registration, auth, profile, and password reset flows.
 * .required() = must be present; .optional() = may be omitted (undefined allowed).
 */
const Joi = require('joi');
const { email, phone } = require('@car-spa/shared-validators');

const passwordRules = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
  .messages({
    'string.pattern.base':
      'Password needs upper, lower, number, and special character',
  });

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: email.required(),
  phone: Joi.string()
    .trim()
    .optional()
    .allow(null, '')
    .pattern(/^$|^\+?[0-9\s\-()]{7,20}$/)
    .messages({ 'string.pattern.base': 'Phone must be empty or a valid format' }),
  password: passwordRules.required(),
});

const loginSchema = Joi.object({
  email: email.required(),
  password: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).optional(),
  phone: phone.optional().allow(null, ''),
}).min(1);

const forgotPasswordSchema = Joi.object({
  email: email.required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().min(10).required(),
  newPassword: passwordRules.required(),
  confirmPassword: Joi.string().required().valid(Joi.ref('newPassword')).messages({
    'any.only': 'newPassword and confirmPassword must match',
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};

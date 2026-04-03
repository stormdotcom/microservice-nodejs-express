/**
 * Public authentication routes: register, login, password reset (token is temporary credential).
 */
const express = require('express');
const rateLimit = require('express-rate-limit');
const userController = require('../controllers/user.controller');
const { validate } = require('../middleware/validate.middleware');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../validators/user.validator');

const router = express.Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authRateLimiter, validate(registerSchema), userController.register);
router.post('/login', authRateLimiter, validate(loginSchema), userController.login);
router.post(
  '/forgot-password',
  authRateLimiter,
  validate(forgotPasswordSchema),
  userController.forgotPassword
);
router.post('/reset-password', validate(resetPasswordSchema), userController.resetPassword);

module.exports = router;

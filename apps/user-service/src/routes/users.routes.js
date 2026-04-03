/**
 * Authenticated user profile and admin user listing routes.
 */
const express = require('express');
const rateLimit = require('express-rate-limit');
const userController = require('../controllers/user.controller');
const { validate } = require('../middleware/validate.middleware');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { updateProfileSchema } = require('../validators/user.validator');

const router = express.Router();

const perUserLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? req.user.userId : req.ip),
});

router.use(authenticate);
router.use(perUserLimiter);

router.get('/me', userController.getProfile);
router.put('/me', validate(updateProfileSchema), userController.updateProfile);

router.get('/', requireRole('ADMIN'), userController.listUsers);
router.get('/:id', requireRole('ADMIN'), userController.getUserById);

module.exports = router;

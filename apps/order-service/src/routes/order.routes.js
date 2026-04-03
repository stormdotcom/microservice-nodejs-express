/** Order routes (authenticated) */
const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createOrderSchema } = require('../validators/order.validator');
const orderController = require('../controllers/order.controller');

const router = express.Router();
router.use(authenticate);
router.post('/', validate(createOrderSchema), orderController.create);
router.get('/', orderController.list);
router.get('/:orderId', orderController.getById);
module.exports = router;

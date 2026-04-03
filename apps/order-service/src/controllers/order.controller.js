/** Order HTTP handlers */
const orderService = require('../services/order.service');
const { asyncWrapper } = require('../middleware/asyncWrapper.middleware');

const create = asyncWrapper(async (req, res) => {
  const order = await orderService.createOrder(req.user.userId, req.body);
  res.status(201).json({ success: true, data: order });
});

const getById = asyncWrapper(async (req, res) => {
  const order = await orderService.getOrderForUser(req.params.orderId, req.user.userId);
  res.json({ success: true, data: order });
});

const list = asyncWrapper(async (req, res) => {
  const rows = await orderService.listOrdersForUser(req.user.userId);
  res.json({ success: true, data: rows });
});

module.exports = { create, getById, list };

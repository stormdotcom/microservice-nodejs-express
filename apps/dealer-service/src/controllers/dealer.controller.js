const dealerService = require('../services/dealer.service');
const { asyncWrapper } = require('../middleware/asyncWrapper.middleware');

const getById = asyncWrapper(async (req, res) => {
  const dealer = await dealerService.getById(req.params.dealerId);
  res.json({ success: true, data: dealer });
});

const list = asyncWrapper(async (req, res) => {
  const rows = await dealerService.listDealers();
  res.json({ success: true, data: rows });
});

module.exports = { getById, list };

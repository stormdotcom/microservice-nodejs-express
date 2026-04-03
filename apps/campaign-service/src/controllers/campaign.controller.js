const campaignService = require('../services/campaign.service');
const { asyncWrapper } = require('../middleware/asyncWrapper.middleware');

const getByCode = asyncWrapper(async (req, res) => {
  const price = Number(req.query.packagePrice || 0);
  const campaign = await campaignService.validateForOrder(req.params.code, price);
  res.json({ success: true, data: campaign });
});

module.exports = { getByCode };

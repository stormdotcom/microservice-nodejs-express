/**
 * Package HTTP handlers.
 */
const packageService = require('../services/package.service');
const { asyncWrapper } = require('../middleware/asyncWrapper.middleware');

const getById = asyncWrapper(async (req, res) => {
  const pkg = await packageService.getById(req.params.packageId);
  res.json({ success: true, data: pkg });
});

const list = asyncWrapper(async (req, res) => {
  const rows = await packageService.listPackages();
  res.json({ success: true, data: rows });
});

module.exports = { getById, list };

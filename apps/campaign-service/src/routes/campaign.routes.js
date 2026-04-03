/**
 * GET /campaigns/code/:code?packagePrice= — validates campaign for pricing in order-service.
 */
const express = require('express');
const campaignController = require('../controllers/campaign.controller');
const router = express.Router();
router.get('/code/:code', campaignController.getByCode);
module.exports = router;

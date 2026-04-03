/**
 * Validates campaign window, usage limits, and minimum order value.
 */
const { AppError } = require('@car-spa/shared-errors');
const campaignRepository = require('../repositories/campaign.repository');

function toNumber(decimal) {
  return Number(decimal);
}

async function validateForOrder(code, packagePrice) {
  const campaign = await campaignRepository.findByCode(code);
  if (!campaign) {
    throw new AppError('Campaign not found', 404, 'CAMPAIGN_NOT_FOUND');
  }
  const now = new Date();
  if (!campaign.isActive || now < campaign.startsAt || now > campaign.expiresAt) {
    throw new AppError('Campaign not active', 400, 'CAMPAIGN_INACTIVE');
  }
  if (campaign.maxUses != null && campaign.usedCount >= campaign.maxUses) {
    throw new AppError('Campaign usage limit reached', 400, 'CAMPAIGN_EXHAUSTED');
  }
  const minOrder = campaign.minOrderValue != null ? toNumber(campaign.minOrderValue) : null;
  if (minOrder != null && packagePrice < minOrder) {
    throw new AppError('Order value below campaign minimum', 400, 'BELOW_MIN_ORDER');
  }
  return campaign;
}

module.exports = { validateForOrder };

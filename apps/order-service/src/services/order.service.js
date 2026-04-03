/**
 * Order orchestration: loads package/dealer/campaign over HTTP before persisting local order.
 * If a downstream service fails, we return 503 and do not write partial orders.
 */
const { AppError } = require('@car-spa/shared-errors');
const { logger } = require('../config/logger');
const { buildClients } = require('../config/httpClients');
const orderRepository = require('../repositories/order.repository');

function roundMoney(n) {
  return Math.round(n * 100) / 100;
}

async function fetchPackage(client, packageId) {
  try {
    const res = await client.get(`/packages/${packageId}`);
    if (res.status >= 200 && res.status < 300 && res.data?.data) {
      return res.data.data;
    }
    if (res.status >= 500) {
      throw new AppError('Package service unavailable', 503, 'PACKAGE_SERVICE_DOWN');
    }
    throw new AppError('Package not found', 404, 'PACKAGE_NOT_FOUND');
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    logger.error('Package service request failed', { err: err.message });
    throw new AppError('Package service unreachable', 503, 'PACKAGE_SERVICE_DOWN');
  }
}

async function fetchDealer(client, dealerId) {
  try {
    const res = await client.get(`/dealers/${dealerId}`);
    if (res.status >= 200 && res.status < 300 && res.data?.data) {
      return res.data.data;
    }
    if (res.status >= 500) {
      throw new AppError('Dealer service unavailable', 503, 'DEALER_SERVICE_DOWN');
    }
    throw new AppError('Dealer not found', 404, 'DEALER_NOT_FOUND');
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    logger.error('Dealer service request failed', { err: err.message });
    throw new AppError('Dealer service unreachable', 503, 'DEALER_SERVICE_DOWN');
  }
}

async function fetchCampaign(client, code, packagePrice) {
  try {
    const res = await client.get(`/campaigns/code/${encodeURIComponent(code)}`, {
      params: { packagePrice },
    });
    if (res.status >= 200 && res.status < 300 && res.data?.data) {
      return res.data.data;
    }
    if (res.status >= 500) {
      throw new AppError('Campaign service unavailable', 503, 'CAMPAIGN_SERVICE_DOWN');
    }
    const msg = res.data?.message || 'Campaign invalid';
    throw new AppError(msg, res.status || 400, 'CAMPAIGN_INVALID');
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    logger.error('Campaign service request failed', { err: err.message });
    throw new AppError('Campaign service unreachable', 503, 'CAMPAIGN_SERVICE_DOWN');
  }
}

function applyDiscount(basePrice, campaign) {
  const value = Number(campaign.discountValue);
  if (campaign.discountType === 'PERCENTAGE') {
    return roundMoney(basePrice * (1 - value / 100));
  }
  return roundMoney(basePrice - value);
}

async function createOrder(userId, body) {
  const { packageClient, dealerClient, campaignClient } = buildClients();
  const pkg = await fetchPackage(packageClient, body.packageId);
  const basePrice = Number(pkg.price);
  await fetchDealer(dealerClient, body.dealerId);

  let campaignId = null;
  let totalPrice = basePrice;
  if (body.campaignCode) {
    const campaign = await fetchCampaign(campaignClient, body.campaignCode, basePrice);
    campaignId = campaign.id;
    totalPrice = applyDiscount(basePrice, campaign);
    if (totalPrice < 0) {
      totalPrice = 0;
    }
  }

  const order = await orderRepository.create({
    userId,
    dealerId: body.dealerId,
    packageId: body.packageId,
    campaignId,
    scheduledAt: new Date(body.scheduledAt),
    totalPrice: String(totalPrice),
    notes: body.notes || null,
  });
  logger.info('Order created', { orderId: order.id, userId });
  return order;
}

async function getOrderForUser(orderId, userId) {
  const order = await orderRepository.findByIdForUser(orderId, userId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  return order;
}

async function listOrdersForUser(userId) {
  return orderRepository.listForUser(userId);
}

module.exports = { createOrder, getOrderForUser, listOrdersForUser };

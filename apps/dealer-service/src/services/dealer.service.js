/** Dealer domain */
const { AppError } = require('@car-spa/shared-errors');
const dealerRepository = require('../repositories/dealer.repository');

async function getById(id) {
  const dealer = await dealerRepository.findById(id);
  if (!dealer || !dealer.isActive) {
    throw new AppError('Dealer not found', 404, 'DEALER_NOT_FOUND');
  }
  return dealer;
}

async function listDealers() {
  return dealerRepository.listActive();
}

module.exports = { getById, listDealers };

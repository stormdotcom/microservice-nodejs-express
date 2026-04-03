/**
 * Package business rules: active packages only for external reads.
 */
const { AppError } = require('@car-spa/shared-errors');
const packageRepository = require('../repositories/package.repository');

async function getById(id) {
  const pkg = await packageRepository.findById(id);
  if (!pkg || !pkg.isActive) {
    throw new AppError('Package not found', 404, 'PACKAGE_NOT_FOUND');
  }
  return pkg;
}

async function listPackages() {
  return packageRepository.listActive();
}

module.exports = { getById, listPackages };

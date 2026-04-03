/**
 * Package routes: GET list and GET by id (for order-service and clients).
 */
const express = require('express');
const packageController = require('../controllers/package.controller');

const router = express.Router();
router.get('/', packageController.list);
router.get('/:packageId', packageController.getById);
module.exports = router;

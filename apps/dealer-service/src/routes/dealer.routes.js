const express = require('express');
const dealerController = require('../controllers/dealer.controller');
const router = express.Router();
router.get('/', dealerController.list);
router.get('/:dealerId', dealerController.getById);
module.exports = router;

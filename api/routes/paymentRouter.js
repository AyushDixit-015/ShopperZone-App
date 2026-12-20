const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
} = require('../controllers/paymentController');
const { authenticate } = require('../middleware/authenticate');

router.post('/create-order', authenticate, createRazorpayOrder);
router.post('/verify', authenticate, verifyRazorpayPayment);

module.exports = router;

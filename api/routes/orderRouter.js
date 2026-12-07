const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
} = require('../controllers/orderController');

router.post('/checkout', authenticate, placeOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/', authenticate, getAllOrders);

module.exports = router;
const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

router.post('/checkout', authenticate, placeOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/', authenticate, getAllOrders);
router.put('/:orderId', authenticate, updateOrderStatus);

module.exports = router;
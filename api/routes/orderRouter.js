const express = require('express');
const router = express.Router();
const { authenticate , isAdmin } = require('../middleware/authenticate');
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

router.post('/checkout', authenticate, placeOrder);
router.get('/my-orders', authenticate, getMyOrders);
router.get('/', authenticate, isAdmin , getAllOrders);
router.put('/:orderId', authenticate, isAdmin , updateOrderStatus);

module.exports = router;
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} = require('../controllers/cartController');

router.get('/', authenticate, getCart);
router.post('/add', authenticate, addToCart);
router.put('/update', authenticate, updateCartItem);
router.delete('/remove/:productId', authenticate, removeFromCart);

module.exports = router;
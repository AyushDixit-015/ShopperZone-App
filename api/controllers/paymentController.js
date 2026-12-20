const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/cartModel');

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay keys are not configured on the server');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

const createRazorpayOrder = async (req, res) => {
  try {
    const razorpay = getRazorpayClient();
    const userId = req.userId || req.user?.userId || req.user?._id;
    const cart = await Cart.findOne({ userId }).populate('items.productId');

    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const subtotal = cart.items.reduce((sum, item) => {
      const prod = item.productId || {};
      const price = Number(item.price ?? prod.price ?? 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);

    if (subtotal <= 0) {
      return res.status(400).json({ message: 'Invalid order total' });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(subtotal * 100),
      currency: 'INR',
      receipt: `sz_${Date.now()}`,
      notes: { userId: String(userId) },
    });

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create Razorpay order', error: err.message });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification fields' });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body)
      .digest('hex');

    const isValid =
      expectedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(razorpay_signature)
      );

    if (!isValid) {
      return res.status(400).json({ message: 'Payment signature verification failed' });
    }

    res.status(200).json({
      verified: true,
      razorpay_order_id,
      razorpay_payment_id,
    });
  } catch (err) {
    res.status(500).json({ message: 'Payment verification error', error: err.message });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
};

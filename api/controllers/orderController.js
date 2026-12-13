const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');

// 1. Place Order / Checkout (Cart -> Order + Invoice, then empty Cart)
const placeOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = cart.items.map((item) => {
      totalAmount += item.price * item.quantity;
      return {
        productId: item.productId._id,
        name: item.productId.name,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        price: item.price,
      };
    });

    const newOrder = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentStatus: 'Paid (Simulated)',
      invoiceNumber: `INV-${Date.now()}`,
    });

    // Order confirm hone ke baad Cart khali karein
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Order placed successfully!',
      order: newOrder,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get logged-in user's orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Get all orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('userId', 'first_name last_name email').sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Update order status (Admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status, orderStatus: status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json(updatedOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { placeOrder, getMyOrders, getAllOrders, updateOrderStatus };
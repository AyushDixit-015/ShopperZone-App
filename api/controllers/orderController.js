const nodemailer = require('nodemailer');
const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');
const User = require('../models/userModel');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendOrderConfirmationEmail(user, order) {
  if (!user?.email) return;

  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border:1px solid #ddd;">${item.name}</td>
        <td style="padding:8px;border:1px solid #ddd;">${item.size || '-'} / ${item.color || '-'}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;">${item.quantity}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₹${Number(item.price).toLocaleString('en-IN')}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;">₹${Number(item.price * item.quantity).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  await transporter.sendMail({
    from: `"ShopperZone" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `Order Confirmed - ${order.invoiceNumber} | ShopperZone`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#222;">
        <h2>Thank you for your order, ${user.first_name || 'Customer'}!</h2>
        <p>Your order has been confirmed. Here are your order & invoice details:</p>
        <p>
          <strong>Invoice Number:</strong> ${order.invoiceNumber}<br/>
          <strong>Order ID:</strong> ${order._id}<br/>
          <strong>Payment Status:</strong> ${order.paymentStatus}<br/>
          <strong>Shipping Address:</strong> ${order.shippingAddress}
        </p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;">
          <thead>
            <tr style="background:#f5f5f5;">
              <th style="padding:8px;border:1px solid #ddd;text-align:left;">Item</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:left;">Size / Color</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:center;">Qty</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:right;">Price</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <h3 style="text-align:right;margin-top:14px;">Total Amount: ₹${Number(order.totalAmount).toLocaleString('en-IN')}</h3>
        <p style="margin-top:20px;">Regards,<br/><strong>Team ShopperZone</strong></p>
      </div>
    `,
  });
}

// 1. Place Order / Checkout (Cart -> Order + Invoice, then empty Cart)
const placeOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { shippingAddress } = req.body;

    if (!shippingAddress || !shippingAddress.trim()) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = cart.items.map((item) => {
      const unitPrice = Number(item.price ?? item.productId?.price ?? 0);
      const qty = Number(item.quantity) || 1;
      totalAmount += unitPrice * qty;

      return {
        productId: item.productId?._id || item.productId,
        name: item.productId?.name || item.name || 'Product',
        size: item.size || 'M',
        color: item.color || 'Standard',
        quantity: qty,
        price: unitPrice,
      };
    });

    const isCod = /Payment:\s*Cash on Delivery/i.test(shippingAddress);
    const paymentStatus = isCod ? 'Pending (COD)' : 'Paid (Simulated)';

    const newOrder = await Order.create({
      userId,
      items: orderItems,
      shippingAddress: shippingAddress.trim(),
      totalAmount,
      paymentStatus,
      orderStatus: 'Placed',
      invoiceNumber: `INV-${Date.now()}`,
    });

    cart.items = [];
    await cart.save();

    // Send confirmation email without blocking order creation if SMTP hiccups
    try {
      const user = await User.findById(userId).select('first_name last_name email');
      await sendOrderConfirmationEmail(user, newOrder);
    } catch (mailErr) {
      console.error('Error sending order confirmation email:', mailErr.message);
    }

    res.status(201).json({
      message: 'Order placed successfully! Confirmation email sent.',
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
    const orders = await Order.find()
      .populate('userId', 'first_name last_name email')
      .sort({ createdAt: -1 });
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
    const allowedStatuses = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { orderStatus: status },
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
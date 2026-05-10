import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Inventory from '../models/Inventory.js';
import Pizza from '../models/Pizza.js';
import razorpayInstance from '../config/razorpay.js';
import { sendOrderConfirmationEmail } from '../utils/email.js';

// POST /api/payment/create-order
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.pizza');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const amount = cart.totalAmount * 100; // paise
    const options = {
      amount,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: { userId: req.user._id.toString() },
    };

    const order = await razorpayInstance.orders.create(options);
    res.status(200).json({ success: true, order, key: process.env.RAZORPAY_KEY_ID });
  } catch (error) { next(error); }
};

// POST /api/payment/verify
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, deliveryAddress } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment details are required' });
    }

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET).update(body).digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Get cart
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.pizza');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Build order items
    const orderItems = cart.items.map(item => ({
      pizza: item.pizza._id,
      pizzaName: item.pizza.name,
      quantity: item.quantity,
      price: item.price,
    }));

    // Create order AFTER payment verification
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount: cart.totalAmount,
      paymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      razorpaySignature: razorpay_signature,
      deliveryAddress: deliveryAddress || req.user.address || {},
      isPaid: true,
    });

    // Reduce inventory AFTER order creation
    for (const item of cart.items) {
      const pizza = await Pizza.findById(item.pizza._id);
      if (pizza) {
        const qty = item.quantity;
        await Inventory.findByIdAndUpdate(pizza.base, { $inc: { quantity: -qty } });
        await Inventory.findByIdAndUpdate(pizza.sauce, { $inc: { quantity: -qty } });
        await Inventory.findByIdAndUpdate(pizza.cheese, { $inc: { quantity: -qty } });
        for (const v of pizza.veggies) { await Inventory.findByIdAndUpdate(v, { $inc: { quantity: -qty } }); }
        for (const m of pizza.meats) { await Inventory.findByIdAndUpdate(m, { $inc: { quantity: -qty } }); }
      }
    }

    // Clear cart
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();

    // Send confirmation email
    await sendOrderConfirmationEmail(req.user.email, req.user.name, order);

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('newOrder', { order, userId: req.user._id });
      io.to(`user_${req.user._id}`).emit('orderUpdate', { order });
    }

    const populatedOrder = await Order.findById(order._id).populate('user', 'name email').populate('items.pizza');
    res.status(201).json({ success: true, message: 'Payment verified and order placed', order: populatedOrder });
  } catch (error) { next(error); }
};

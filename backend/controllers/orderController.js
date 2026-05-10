import Order from '../models/Order.js';

// GET /api/orders (user's orders)
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('items.pizza').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) { next(error); }
};

// GET /api/orders/:id
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone').populate('items.pizza');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.status(200).json({ success: true, order });
  } catch (error) { next(error); }
};

// GET /api/orders/admin/all (admin)
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter).populate('user', 'name email phone').populate('items.pizza').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

// PUT /api/orders/admin/:id/status (admin)
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date() });
    await order.save();

    const populated = await Order.findById(order._id).populate('user', 'name email phone').populate('items.pizza');

    // Socket.IO: emit to user and admin
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${order.user}`).emit('orderStatusUpdate', { orderId: order._id, status, order: populated });
      io.to('admin').emit('adminOrderUpdate', { order: populated });
    }

    res.status(200).json({ success: true, message: 'Order status updated', order: populated });
  } catch (error) { next(error); }
};

// GET /api/orders/admin/analytics
export const getAnalytics = async (req, res, next) => {
  try {
    const [totalOrders, totalRevenue, statusBreakdown, recentOrders, dailyRevenue] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
      Order.aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]),
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        statusBreakdown,
        recentOrders,
        dailyRevenue,
      },
    });
  } catch (error) { next(error); }
};

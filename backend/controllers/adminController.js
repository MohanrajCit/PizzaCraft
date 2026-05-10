import Order from '../models/Order.js';

// GET /api/admin/analytics/revenue
export const getRevenueAnalytics = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // past 6 days + today = 7 days
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const pipeline = [
      {
        $match: {
          isPaid: true,
          paymentId: { $exists: true, $ne: '' },
          razorpayOrderId: { $exists: true, $ne: '' },
          status: { $in: ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'] },
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          revenue: 1,
          count: 1,
        },
      },
    ];

    const results = await Order.aggregate(pipeline);

    // Ensure all 7 days are represented, even if 0 revenue
    const filledData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const existing = results.find(r => r.date === dateStr);
      filledData.push({
        date: dateStr,
        revenue: existing ? existing.revenue : 0,
        count: existing ? existing.count : 0,
      });
    }

    res.status(200).json(filledData);
  } catch (error) {
    next(error);
  }
};

import express from 'express';
import { getMyOrders, getOrderById, getAllOrders, updateOrderStatus, getAnalytics } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getMyOrders);
router.get('/admin/all', protect, adminOnly, getAllOrders);
router.get('/admin/analytics', protect, adminOnly, getAnalytics);
router.get('/:id', protect, getOrderById);
router.put('/admin/:id/status', protect, adminOnly, updateOrderStatus);

export default router;

import express from 'express';
import { getRevenueAnalytics } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics/revenue', protect, adminOnly, getRevenueAnalytics);

export default router;

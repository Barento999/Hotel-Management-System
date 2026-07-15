import { Router } from 'express';
import { getStats, getMonthlyRevenue, getRoomTypeStats, getRecentActivity, getNotifications } from '../controllers/dashboardController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/stats', auth, getStats);
router.get('/monthly-revenue', auth, getMonthlyRevenue);
router.get('/room-type-stats', auth, getRoomTypeStats);
router.get('/recent-activity', auth, getRecentActivity);
router.get('/notifications', auth, getNotifications);

export default router;

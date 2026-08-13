import { Router } from 'express';
import { getStats, getMonthlyRevenue, getRoomTypeStats, getRecentActivity, getNotifications } from '../controllers/dashboardController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'), getStats);
router.get('/monthly-revenue', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'), getMonthlyRevenue);
router.get('/room-type-stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'), getRoomTypeStats);
router.get('/recent-activity', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'), getRecentActivity);
router.get('/notifications', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'ACCOUNTANT'), getNotifications);

export default router;

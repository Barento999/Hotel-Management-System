import { Router } from 'express';
import { getAll, getUnreadCount, create, markAsRead, markAllAsRead } from '../controllers/notificationController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/unread-count', auth, getUnreadCount);
router.get('/', auth, getAll);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), create);
router.patch('/read-all', auth, markAllAsRead);
router.patch('/:id/read', auth, markAsRead);

export default router;

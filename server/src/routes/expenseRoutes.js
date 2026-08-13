import { Router } from 'express';
import { getAll, getStats, create } from '../controllers/expenseController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getStats);
router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getAll);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), create);

export default router;

import { Router } from 'express';
import { getAll, getStats, create, update, assign, complete } from '../controllers/housekeepingController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'), getStats);
router.get('/', auth, getAll);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), create);
router.put('/:id', auth, update);
router.patch('/:id/assign', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'), assign);
router.patch('/:id/complete', auth, authorize('HOUSEKEEPING'), complete);

export default router;

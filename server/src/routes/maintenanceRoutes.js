import { Router } from 'express';
import { getAll, getStats, create, update, assign, complete, remove } from '../controllers/maintenanceController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'), getAll);
router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'), getStats);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), update);
router.patch('/:id/assign', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), assign);
router.patch('/:id/complete', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'HOUSEKEEPING'), complete);
router.delete('/:id', auth, authorize('SUPER_ADMIN'), remove);

export default router;

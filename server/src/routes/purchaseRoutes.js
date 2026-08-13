import { Router } from 'express';
import { getAll, getById, create, updateStatus, remove } from '../controllers/purchaseController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getAll);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), create);
router.patch('/:id/status', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), updateStatus);
router.delete('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), remove);

export default router;

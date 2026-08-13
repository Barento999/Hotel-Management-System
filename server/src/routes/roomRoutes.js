import { Router } from 'express';
import { getAll, getStats, getById, create, update, remove, updateStatus } from '../controllers/roomController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createRoomValidation, updateRoomValidation } from '../validators/roomValidator.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getStats);
router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getAll);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), createRoomValidation, validate, create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), updateRoomValidation, validate, update);
router.delete('/:id', auth, authorize('SUPER_ADMIN'), remove);
router.patch('/:id/status', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), updateStatus);

export default router;

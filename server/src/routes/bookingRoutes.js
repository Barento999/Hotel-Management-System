import { Router } from 'express';
import { getAll, getStats, getById, create, checkIn, checkOut, cancel } from '../controllers/bookingController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingValidation } from '../validators/bookingValidator.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getStats);
router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), createBookingValidation, validate, create);
router.patch('/:id/check-in', auth, authorize('RECEPTIONIST'), checkIn);
router.patch('/:id/check-out', auth, authorize('RECEPTIONIST', 'CASHIER'), checkOut);
router.patch('/:id/cancel', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), cancel);

export default router;

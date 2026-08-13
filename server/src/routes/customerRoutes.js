import { Router } from 'express';
import { getAll, getById, create, update, remove, getBookings } from '../controllers/customerController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCustomerValidation, updateCustomerValidation } from '../validators/customerValidator.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getAll);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getById);
router.get('/:id/bookings', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), getBookings);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), createCustomerValidation, validate, create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST'), updateCustomerValidation, validate, update);
router.delete('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), remove);

export default router;

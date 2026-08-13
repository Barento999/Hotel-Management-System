import { Router } from 'express';
import { getAll, getStats, create, refund } from '../controllers/paymentController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPaymentValidation } from '../validators/paymentValidator.js';

const router = Router();

router.get('/stats', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'), getStats);
router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'), getAll);
router.post('/', auth, authorize('SUPER_ADMIN', 'RECEPTIONIST', 'CASHIER'), createPaymentValidation, validate, create);
router.patch('/:id/refund', auth, authorize('SUPER_ADMIN', 'CASHIER'), refund);

export default router;

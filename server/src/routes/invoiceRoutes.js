import { Router } from 'express';
import { getAll, getById, getPdf, create, update } from '../controllers/invoiceController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'), getAll);
router.get('/:id/pdf', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'), getPdf);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER', 'ACCOUNTANT'), getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RECEPTIONIST', 'CASHIER'), create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), validate, update);

export default router;

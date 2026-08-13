import { Router } from 'express';
import { getAll, processPayroll, update, getPayslip } from '../controllers/payrollController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getAll);
router.post('/process', auth, authorize('SUPER_ADMIN', 'ACCOUNTANT'), processPayroll);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'ACCOUNTANT'), update);
router.get('/:id/payslip', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getPayslip);

export default router;

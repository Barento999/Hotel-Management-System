import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/supplierController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getAll);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), update);
router.delete('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'), remove);

export default router;

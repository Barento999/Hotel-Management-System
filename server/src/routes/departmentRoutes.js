import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/departmentController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getAll);
router.get('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getById);
router.post('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), create);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), update);
router.delete('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), remove);

export default router;

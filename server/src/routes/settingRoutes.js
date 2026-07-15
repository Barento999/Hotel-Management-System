import { Router } from 'express';
import { getAll, getByCategory, set } from '../controllers/settingController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, getAll);
router.get('/:category', auth, getByCategory);
router.put('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), set);

export default router;

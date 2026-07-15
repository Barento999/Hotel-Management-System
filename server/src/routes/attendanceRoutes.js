import { Router } from 'express';
import { getAll, checkIn, checkOut, update } from '../controllers/attendanceController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getAll);
router.post('/check-in', auth, checkIn);
router.post('/check-out', auth, checkOut);
router.put('/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), update);

export default router;

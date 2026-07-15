import { Router } from 'express';
import { getAll } from '../controllers/auditLogController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getAll);

export default router;

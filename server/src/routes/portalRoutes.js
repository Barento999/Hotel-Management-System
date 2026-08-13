import { Router } from 'express';
import { getProfile, updateProfile, getMyBookings, getMyInvoices } from '../controllers/portalController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.use(auth, authorize('CUSTOMER'));

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.get('/bookings', getMyBookings);
router.get('/invoices', getMyInvoices);

export default router;

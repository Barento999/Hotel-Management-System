import { Router } from 'express';
import { daily, weekly, monthly, yearly, occupancy, revenue, guests, inventory, staff, expenses, restaurant } from '../controllers/reportController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();
const REPORT_ROLES = ['SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT'];

router.get('/daily', auth, authorize(...REPORT_ROLES), daily);
router.get('/weekly', auth, authorize(...REPORT_ROLES), weekly);
router.get('/monthly', auth, authorize(...REPORT_ROLES), monthly);
router.get('/yearly', auth, authorize(...REPORT_ROLES), yearly);
router.get('/occupancy', auth, authorize(...REPORT_ROLES), occupancy);
router.get('/revenue', auth, authorize(...REPORT_ROLES), revenue);
router.get('/guests', auth, authorize(...REPORT_ROLES), guests);
router.get('/inventory', auth, authorize(...REPORT_ROLES), inventory);
router.get('/staff', auth, authorize(...REPORT_ROLES), staff);
router.get('/expenses', auth, authorize(...REPORT_ROLES), expenses);
router.get('/restaurant', auth, authorize(...REPORT_ROLES), restaurant);

export default router;

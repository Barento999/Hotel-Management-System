import { Router } from 'express';
import { daily, weekly, monthly, yearly, occupancy, revenue, guests, inventory, staff, expenses, restaurant } from '../controllers/reportController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/daily', auth, daily);
router.get('/weekly', auth, weekly);
router.get('/monthly', auth, monthly);
router.get('/yearly', auth, yearly);
router.get('/occupancy', auth, occupancy);
router.get('/revenue', auth, revenue);
router.get('/guests', auth, guests);
router.get('/inventory', auth, inventory);
router.get('/staff', auth, staff);
router.get('/expenses', auth, expenses);
router.get('/restaurant', auth, restaurant);

export default router;

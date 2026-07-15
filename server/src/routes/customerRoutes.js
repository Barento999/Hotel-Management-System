import { Router } from 'express';
import { getAll, getById, create, update, remove, getBookings } from '../controllers/customerController.js';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCustomerValidation, updateCustomerValidation } from '../validators/customerValidator.js';

const router = Router();

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.get('/:id/bookings', auth, getBookings);
router.post('/', auth, createCustomerValidation, validate, create);
router.put('/:id', auth, updateCustomerValidation, validate, update);
router.delete('/:id', auth, remove);

export default router;

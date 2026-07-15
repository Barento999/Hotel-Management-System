import { Router } from 'express';
import { getCategories, createCategory, getItems, createItem, updateItem, recordTransaction, getLowStock } from '../controllers/inventoryController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/categories', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getCategories);
router.post('/categories', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), createCategory);

router.get('/items', auth, getItems);
router.post('/items', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), createItem);
router.put('/items/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), updateItem);

router.post('/transactions', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), recordTransaction);
router.get('/low-stock', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), getLowStock);

export default router;

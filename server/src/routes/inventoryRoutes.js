import { Router } from 'express';
import { getCategories, createCategory, updateCategory, getItems, createItem, updateItem, recordTransaction, getLowStock, getTransactions } from '../controllers/inventoryController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/categories', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), getCategories);
router.post('/categories', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), createCategory);
router.put('/categories/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER'), updateCategory);

router.get('/items', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), getItems);
router.post('/items', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), createItem);
router.put('/items/:id', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), updateItem);

router.get('/transactions', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), getTransactions);
router.post('/transactions', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), recordTransaction);
router.get('/low-stock', auth, authorize('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER'), getLowStock);

export default router;

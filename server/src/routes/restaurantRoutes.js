import { Router } from 'express';
import { getCategories, createCategory, updateCategory, getItems, createItem, updateItem, getOrders, createOrder, updateOrderStatus, getOrderById } from '../controllers/restaurantController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/categories', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), getCategories);
router.post('/categories', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), createCategory);
router.put('/categories/:id', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), updateCategory);

router.get('/items', auth, getItems);
router.post('/items', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER', 'CHEF'), createItem);
router.put('/items/:id', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), updateItem);

router.get('/orders', auth, getOrders);
router.get('/orders/:id', auth, getOrderById);
router.post('/orders', auth, authorize('RECEPTIONIST', 'WAITER'), createOrder);
router.patch('/orders/:id/status', auth, authorize('CHEF', 'WAITER', 'RESTAURANT_MANAGER'), updateOrderStatus);

export default router;

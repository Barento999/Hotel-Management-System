import { Router } from 'express';
import { getCategories, createCategory, updateCategory, getItems, createItem, updateItem, getOrders, createOrder, updateOrderStatus, getOrderById } from '../controllers/restaurantController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const RESTAURANT_ROLES = ['SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER', 'CHEF', 'WAITER'];

router.get('/categories', auth, authorize(...RESTAURANT_ROLES), getCategories);
router.post('/categories', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), createCategory);
router.put('/categories/:id', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), updateCategory);

router.get('/items', auth, authorize(...RESTAURANT_ROLES), getItems);
router.post('/items', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER', 'CHEF'), createItem);
router.put('/items/:id', auth, authorize('SUPER_ADMIN', 'RESTAURANT_MANAGER'), updateItem);

router.get('/orders', auth, authorize(...RESTAURANT_ROLES), getOrders);
router.get('/orders/:id', auth, authorize(...RESTAURANT_ROLES), getOrderById);
router.post('/orders', auth, authorize('SUPER_ADMIN', 'RECEPTIONIST', 'WAITER'), createOrder);
router.patch('/orders/:id/status', auth, authorize('SUPER_ADMIN', 'CHEF', 'WAITER', 'RESTAURANT_MANAGER'), updateOrderStatus);

export default router;

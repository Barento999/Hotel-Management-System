const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/serviceController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', auth, ctrl.getAll);

router.post('/', auth, [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
  body('category').isIn(['food', 'spa', 'laundry', 'transport', 'other']).withMessage('Invalid category'),
], validate, ctrl.create);

router.post('/order', auth, [
  body('booking_id').isUUID().withMessage('Valid booking ID is required'),
  body('service_id').isUUID().withMessage('Valid service ID is required'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
], validate, ctrl.orderService);

router.get('/orders/:bookingId', auth, ctrl.getOrdersByBooking);

module.exports = router;

const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);

router.post('/', auth, [
  body('booking_id').isUUID().withMessage('Valid booking ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
  body('payment_method').isIn(['cash', 'card', 'bank_transfer', 'online']).withMessage('Invalid payment method'),
], validate, ctrl.create);

module.exports = router;

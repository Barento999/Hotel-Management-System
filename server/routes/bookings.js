const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/bookingController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);

router.post('/', auth, [
  body('guest_id').isUUID().withMessage('Valid guest ID is required'),
  body('room_id').isUUID().withMessage('Valid room ID is required'),
  body('check_in').isISO8601().withMessage('Valid check-in date is required'),
  body('check_out').isISO8601().withMessage('Valid check-out date is required'),
], validate, ctrl.create);

router.patch('/:id/check-in', auth, ctrl.checkIn);
router.patch('/:id/check-out', auth, ctrl.checkOut);
router.patch('/:id/cancel', auth, ctrl.cancel);

module.exports = router;

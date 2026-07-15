const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/roomController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);

router.post('/', auth, [
  body('room_number').trim().notEmpty().withMessage('Room number is required'),
  body('room_type').isIn(['single', 'double', 'suite', 'deluxe', 'presidential']).withMessage('Invalid room type'),
  body('floor').isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('price_per_night').isFloat({ min: 0 }).withMessage('Price must be positive'),
], validate, ctrl.create);

router.put('/:id', auth, [
  body('room_number').trim().notEmpty().withMessage('Room number is required'),
  body('room_type').isIn(['single', 'double', 'suite', 'deluxe', 'presidential']).withMessage('Invalid room type'),
  body('floor').isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('price_per_night').isFloat({ min: 0 }).withMessage('Price must be positive'),
], validate, ctrl.update);

router.delete('/:id', auth, ctrl.remove);

module.exports = router;

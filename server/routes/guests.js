const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/guestController');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);

router.post('/', auth, [
  body('full_name').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Invalid email'),
], validate, ctrl.create);

router.put('/:id', auth, [
  body('full_name').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Invalid email'),
], validate, ctrl.update);

router.delete('/:id', auth, ctrl.remove);

module.exports = router;

const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
const { auth } = require('../middleware/auth');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);
router.post('/', auth, ctrl.create);
router.patch('/:id/check-in', auth, ctrl.checkIn);
router.patch('/:id/check-out', auth, ctrl.checkOut);
router.patch('/:id/cancel', auth, ctrl.cancel);

module.exports = router;

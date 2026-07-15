const router = require('express').Router();
const ctrl = require('../controllers/serviceController');
const { auth } = require('../middleware/auth');

router.get('/', auth, ctrl.getAll);
router.post('/', auth, ctrl.create);
router.post('/order', auth, ctrl.orderService);
router.get('/orders/:bookingId', auth, ctrl.getOrdersByBooking);

module.exports = router;

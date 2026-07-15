const router = require('express').Router();
const ctrl = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);
router.post('/', auth, ctrl.create);

module.exports = router;

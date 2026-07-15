const router = require('express').Router();
const ctrl = require('../controllers/roomController');
const { auth } = require('../middleware/auth');

router.get('/stats', auth, ctrl.getStats);
router.get('/', auth, ctrl.getAll);
router.get('/:id', auth, ctrl.getById);
router.post('/', auth, ctrl.create);
router.put('/:id', auth, ctrl.update);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;

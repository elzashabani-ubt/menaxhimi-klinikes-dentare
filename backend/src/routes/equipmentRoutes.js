const router = require('express').Router();
const ctrl = require('../controllers/equipmentController');
const { authenticate, authorize } = require('../middlewares/auth');

router.get('/', ctrl.listPublic);
router.get('/manage', authenticate, authorize('admin'), ctrl.listAll);
router.post('/', authenticate, authorize('admin'), ctrl.create);
router.put('/:id', authenticate, authorize('admin'), ctrl.update);
router.delete('/:id', authenticate, authorize('admin'), ctrl.remove);

module.exports = router;
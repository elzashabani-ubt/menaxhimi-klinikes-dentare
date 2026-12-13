const router = require('express').Router();
const ctrl = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middlewares/auth');

router.get('/public', ctrl.listPublic);
router.get('/', authenticate, authorize('admin'), ctrl.listAll);
router.post('/', authenticate, authorize('admin'), ctrl.create);
router.get('/mine', authenticate, authorize('patient'), ctrl.mine);
router.post('/mine', authenticate, authorize('patient'), ctrl.saveMine);
router.delete('/mine/:id', authenticate, authorize('patient'), ctrl.removeMine);
router.put('/:id', authenticate, authorize('admin'), ctrl.update);
router.delete('/:id', authenticate, authorize('admin'), ctrl.remove);

module.exports = router;
const router = require('express').Router();
const ctrl = require('../controllers/serviceController');
const { authenticate, authorize } = require('../middlewares/auth');

router.get('/', ctrl.listPublic); // publike: vetem sherbimet aktive
router.get('/manage', authenticate, authorize('admin', 'receptionist'), ctrl.listAll);
router.post('/', authenticate, authorize('admin'), ctrl.create);
router.put('/:id', authenticate, authorize('admin'), ctrl.update);
router.delete('/:id', authenticate, authorize('admin'), ctrl.remove);

module.exports = router;

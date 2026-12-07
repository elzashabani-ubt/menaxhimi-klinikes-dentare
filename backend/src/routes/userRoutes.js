const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { authorize } = require('../middlewares/auth');

router.use(authorize('admin'));

router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

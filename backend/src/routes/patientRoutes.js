const router = require('express').Router();
const ctrl = require('../controllers/patientController');
const { authorize } = require('../middlewares/auth');

// Qasja per stafin kontrollohet ne routes/index.js
router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;

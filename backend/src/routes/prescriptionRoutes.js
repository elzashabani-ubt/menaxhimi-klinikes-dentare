const router = require('express').Router();
const ctrl = require('../controllers/prescriptionController');
const { authorize } = require('../middlewares/auth');

router.get('/', ctrl.list);
router.post('/', authorize('dentist'), ctrl.create);
router.get('/patients', authorize('dentist'), ctrl.myPatients);
router.delete('/:id', authorize('admin', 'dentist'), ctrl.remove);

module.exports = router;
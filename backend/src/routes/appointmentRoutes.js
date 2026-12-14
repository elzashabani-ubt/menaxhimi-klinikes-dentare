const router = require('express').Router();
const ctrl = require('../controllers/appointmentController');
const { authorize } = require('../middlewares/auth');

const STAFF = ['admin', 'dentist', 'receptionist'];

router.get('/', ctrl.list);          
router.get('/free-slots', ctrl.freeSlots);
router.get('/:id', ctrl.get);
router.post('/', authorize('admin', 'receptionist', 'patient'), ctrl.create);
router.put('/:id', authorize(...STAFF), ctrl.update);
router.patch('/:id/status', authorize(...STAFF), ctrl.changeStatus);
router.patch('/:id/cancel', ctrl.cancel);
router.delete('/:id', authorize('admin'), ctrl.remove);

router.get('/:id/treatments', ctrl.treatments);
router.post('/:id/treatments', authorize(...STAFF), ctrl.addTreatment);
router.delete('/:id/treatments/:tid', authorize(...STAFF), ctrl.removeTreatment);

module.exports = router;
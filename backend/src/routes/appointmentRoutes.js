const router = require('express').Router();
const ctrl = require('../controllers/appointmentController');
const { authorize } = require('../middlewares/auth');

const STAFF = ['admin', 'dentist', 'receptionist'];

router.get('/', ctrl.list);           // pacienti sheh vetem terminet e veta, dentisti te vetat
router.get('/:id', ctrl.get);
router.post('/', authorize('admin', 'receptionist', 'patient'), ctrl.create);
router.put('/:id', authorize(...STAFF), ctrl.update);
router.patch('/:id/status', authorize(...STAFF), ctrl.changeStatus);
router.patch('/:id/cancel', ctrl.cancel);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;

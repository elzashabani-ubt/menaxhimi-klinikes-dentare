const router = require('express').Router();
const ctrl = require('../controllers/invoiceController');
const { authorize } = require('../middlewares/auth');

const FINANCE = ['admin', 'receptionist'];

router.get('/', authorize(...FINANCE, 'patient'), ctrl.list); 
router.get('/:id', authorize(...FINANCE, 'patient'), ctrl.get);
router.post('/', authorize(...FINANCE), ctrl.create);
router.post('/:id/payments', authorize(...FINANCE), ctrl.pay);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
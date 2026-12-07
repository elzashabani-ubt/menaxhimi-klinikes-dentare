const router = require('express').Router();
const ctrl = require('../controllers/contactController');
const { authenticate, authorize } = require('../middlewares/auth');
const rateLimit = require('../middlewares/rateLimit');

const limiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });

router.post('/', limiter, ctrl.send);
router.get('/', authenticate, authorize('admin'), ctrl.list);
router.delete('/:id', authenticate, authorize('admin'), ctrl.remove);

module.exports = router;

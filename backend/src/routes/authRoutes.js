const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { authenticate, authorize } = require('../middlewares/auth');
const rateLimit = require('../middlewares/rateLimit');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

router.post('/login', limiter, ctrl.login);
router.post('/signup', limiter, ctrl.signup);
router.post('/forgot', limiter, ctrl.forgotPassword);
router.post('/reset', limiter, ctrl.resetPassword);
router.post('/register', authenticate, authorize('admin'), ctrl.register);
router.get('/me', authenticate, ctrl.me);
router.put('/me', authenticate, ctrl.updateMe);
router.put('/password', authenticate, limiter, ctrl.changePassword);
router.get('/dentists', authenticate, ctrl.dentists);

module.exports = router;
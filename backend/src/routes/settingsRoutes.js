const router = require('express').Router();
const ctrl = require('../controllers/settingsController');
const { authenticate, authorize } = require('../middlewares/auth');

router.get('/', ctrl.get); // publike: faqja i lexon per tekstet
router.put('/', authenticate, authorize('admin'), ctrl.update);

module.exports = router;
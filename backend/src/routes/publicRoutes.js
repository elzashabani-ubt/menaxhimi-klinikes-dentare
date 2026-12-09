const router = require('express').Router();
const ctrl = require('../controllers/publicController');

router.get('/stats', ctrl.stats);
router.get('/team', ctrl.team);

module.exports = router;
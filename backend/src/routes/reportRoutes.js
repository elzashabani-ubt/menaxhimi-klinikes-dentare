const router = require('express').Router();
router.get('/', require('../controllers/reportController').get);
module.exports = router;
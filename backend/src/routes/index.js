const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');

const STAFF = ['admin', 'dentist', 'receptionist'];

// Rruge publike (vete brenda tyre percaktohet cfare kerkon login)
router.use('/auth', require('./authRoutes'));
router.use('/services', require('./serviceRoutes'));
router.use('/reviews', require('./reviewRoutes'));
router.use('/contact', require('./contactRoutes'));

// Rruge te mbrojtura
router.use('/users', authenticate, require('./userRoutes'));
router.use('/patients', authenticate, authorize(...STAFF), require('./patientRoutes'));
router.use('/appointments', authenticate, require('./appointmentRoutes'));
router.use('/inventory', authenticate, authorize('admin', 'receptionist'), require('./inventoryRoutes'));
router.use('/dashboard', authenticate, authorize(...STAFF), require('./dashboardRoutes'));

module.exports = router;

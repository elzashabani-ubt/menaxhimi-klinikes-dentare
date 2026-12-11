const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');

const STAFF = ['admin', 'dentist', 'receptionist'];

router.use('/auth', require('./authRoutes'));
router.use('/services', require('./serviceRoutes'));
router.use('/reviews', require('./reviewRoutes'));
router.use('/contact', require('./contactRoutes'));
router.use('/settings', require('./settingsRoutes'));
router.use('/equipment', require('./equipmentRoutes'));
router.use('/faqs', require('./faqRoutes'));
router.use('/public', require('./publicRoutes'));

router.use('/users', authenticate, require('./userRoutes'));
router.use('/patients', authenticate, authorize(...STAFF), require('./patientRoutes'));
router.use('/appointments', authenticate, require('./appointmentRoutes'));
router.use('/inventory', authenticate, authorize('admin', 'receptionist'), require('./inventoryRoutes'));
router.use('/invoices', authenticate, require('./invoiceRoutes'));
router.use('/reports', authenticate, authorize('admin'), require('./reportRoutes'));
router.use('/dashboard', authenticate, authorize(...STAFF), require('./dashboardRoutes'));
router.use('/prescriptions', authenticate, authorize('admin', 'dentist', 'patient'), require('./prescriptionRoutes'));

module.exports = router;
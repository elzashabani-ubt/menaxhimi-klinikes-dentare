const db = require('../config/db');

const q = async (sql, params = []) => (await db.query(sql, params))[0];
// dentisti sheh vetem terminet e veta
const scope = (dentistId, alias = '') => (dentistId ? { sql: `WHERE ${alias}dentist_id = ?`, params: [dentistId] } : { sql: '', params: [] });

exports.statusCounts = (dentistId) => {
  const w = scope(dentistId);
  return q(`SELECT status, COUNT(*) AS count FROM appointments ${w.sql} GROUP BY status`, w.params);
};

exports.serviceCounts = (dentistId) => {
  const w = scope(dentistId, 'a.');
  return q(
    `SELECT COALESCE(s.name, NULLIF(a.reason, ''), 'Tjetër') AS name, COUNT(*) AS count
     FROM appointments a LEFT JOIN services s ON s.id = a.service_id ${w.sql}
     GROUP BY name ORDER BY count DESC LIMIT 6`, w.params);
};

exports.monthlyCounts = (dentistId) => {
  const extra = dentistId ? 'AND dentist_id = ?' : '';
  return q(
    `SELECT DATE_FORMAT(appointment_date, '%Y-%m') AS ym, COUNT(*) AS count
     FROM appointments
     WHERE appointment_date >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH) ${extra}
     GROUP BY ym ORDER BY ym`, dentistId ? [dentistId] : []);
};

exports.totals = async (dentistId) => {
  if (dentistId) {
    const [row] = await q(
      `SELECT
         (SELECT COUNT(DISTINCT patient_id) FROM appointments WHERE dentist_id = ?) AS patients,
         (SELECT COUNT(DISTINCT patient_id) FROM appointments WHERE dentist_id = ? AND appointment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)) AS active_patients,
         (SELECT COUNT(*) FROM appointments WHERE dentist_id = ?) AS appointments,
         (SELECT COUNT(*) FROM appointments WHERE dentist_id = ? AND DATE(appointment_date) = CURDATE()) AS today,
         (SELECT COUNT(*) FROM treatments t JOIN appointments a ON a.id = t.appointment_id WHERE a.dentist_id = ?) AS treatments,
         1 AS dentists, 1 AS staff`,
      [dentistId, dentistId, dentistId, dentistId, dentistId]);
    return row;
  }
  const [row] = await q(
    `SELECT
       (SELECT COUNT(*) FROM patients) AS patients,
       (SELECT COUNT(DISTINCT patient_id) FROM appointments WHERE appointment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)) AS active_patients,
       (SELECT COUNT(*) FROM appointments) AS appointments,
       (SELECT COUNT(*) FROM appointments WHERE DATE(appointment_date) = CURDATE()) AS today,
       (SELECT COUNT(*) FROM treatments) AS treatments,
       (SELECT COUNT(*) FROM users WHERE role <> 'patient') AS staff,
       (SELECT COUNT(*) FROM users WHERE role = 'dentist' AND is_active = 1) AS dentists,
       (SELECT COUNT(*) FROM services) AS services,
       (SELECT COUNT(*) FROM inventory_items) AS inventory,
       (SELECT COUNT(*) FROM inventory_items WHERE quantity <= reorder_level) AS low_stock,
       (SELECT COUNT(*) FROM reviews) AS reviews,
       (SELECT COUNT(*) FROM contact_messages) AS messages,
       (SELECT COALESCE(SUM(amount), 0) FROM payments) AS revenue,
       (SELECT COALESCE(SUM(amount - paid_amount), 0) FROM invoices) AS due`);
  return row;
};

exports.revenueMonthly = () => q(
  `SELECT DATE_FORMAT(paid_at, '%Y-%m') AS ym, SUM(amount) AS total FROM payments
   WHERE paid_at >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
   GROUP BY ym ORDER BY ym`);

exports.patientGrowth = async () => {
  const monthly = await q(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS ym, COUNT(*) AS count FROM patients
     WHERE created_at >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
     GROUP BY ym ORDER BY ym`);
  const [{ before }] = await q(
    "SELECT COUNT(*) AS `before` FROM patients WHERE created_at < DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)");
  return { monthly, before: Number(before) };
};
const db = require('../config/db');

exports.statusCounts = async () => {
  const [rows] = await db.query('SELECT status, COUNT(*) AS count FROM appointments GROUP BY status');
  return rows;
};

exports.serviceCounts = async () => {
  const [rows] = await db.query(
    `SELECT COALESCE(s.name, NULLIF(a.reason, ''), 'Tjetër') AS name, COUNT(*) AS count
     FROM appointments a LEFT JOIN services s ON s.id = a.service_id
     GROUP BY name ORDER BY count DESC LIMIT 6`
  );
  return rows;
};

exports.monthlyCounts = async () => {
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(appointment_date, '%Y-%m') AS ym, COUNT(*) AS count
     FROM appointments
     WHERE appointment_date >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
     GROUP BY ym ORDER BY ym`
  );
  return rows;
};

exports.totals = async () => {
  const [[row]] = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM patients) AS patients,
       (SELECT COUNT(*) FROM appointments) AS appointments,
       (SELECT COUNT(*) FROM appointments WHERE DATE(appointment_date) = CURDATE()) AS today,
       (SELECT COUNT(*) FROM users WHERE role <> 'patient') AS staff,
       (SELECT COUNT(*) FROM users WHERE role = 'dentist') AS dentists,
       (SELECT COUNT(*) FROM services) AS services,
       (SELECT COUNT(*) FROM inventory_items) AS inventory,
       (SELECT COUNT(*) FROM inventory_items WHERE quantity <= reorder_level) AS low_stock,
       (SELECT COUNT(*) FROM reviews) AS reviews,
       (SELECT COUNT(*) FROM contact_messages) AS messages`
  );
  return row;
};

exports.revenueMonthly = async () => {
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(a.appointment_date, '%Y-%m') AS ym, SUM(s.price) AS count
     FROM appointments a JOIN services s ON s.id = a.service_id
     WHERE a.status = 'completed' GROUP BY ym ORDER BY ym`);
  return rows;
};

exports.patientsMonthly = async () => {
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS ym, COUNT(*) AS count FROM patients GROUP BY ym ORDER BY ym`);
  return rows;
};

exports.money = async () => {
  const [[row]] = await db.query(
    `SELECT COALESCE(SUM(IF(a.status = 'completed', s.price, 0)), 0) AS revenue,
       COALESCE(SUM(IF(a.status IN ('pending','confirmed'), s.price, 0)), 0) AS expected,
       COALESCE(SUM(a.status = 'completed'), 0) AS treatments
     FROM appointments a LEFT JOIN services s ON s.id = a.service_id`);
  return row;
};

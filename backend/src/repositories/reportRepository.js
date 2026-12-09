const db = require('../config/db');

const q = async (sql, params = []) => (await db.query(sql, params))[0];
// kufijte e periudhes: [from 00:00, to 23:59:59]
const range = (from, to) => [`${from} 00:00:00`, `${to} 23:59:59`];

exports.kpis = async (from, to) => {
  const [a, b] = range(from, to);
  const [row] = await q(
    `SELECT
       (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE paid_at BETWEEN ? AND ?) AS revenue,
       (SELECT COALESCE(SUM(amount), 0) FROM invoices WHERE created_at BETWEEN ? AND ?) AS billed,
       (SELECT COALESCE(SUM(amount - paid_amount), 0) FROM invoices) AS due,
       (SELECT COUNT(*) FROM appointments WHERE appointment_date BETWEEN ? AND ?) AS appointments,
       (SELECT COUNT(*) FROM appointments WHERE appointment_date BETWEEN ? AND ? AND status = 'completed') AS completed,
       (SELECT COUNT(*) FROM appointments WHERE appointment_date BETWEEN ? AND ? AND status IN ('cancelled','no_show')) AS lost,
       (SELECT COUNT(*) FROM patients WHERE created_at BETWEEN ? AND ?) AS new_patients,
       (SELECT COUNT(*) FROM treatments t JOIN appointments ap ON ap.id = t.appointment_id WHERE ap.appointment_date BETWEEN ? AND ?) AS treatments`,
    [a, b, a, b, a, b, a, b, a, b, a, b, a, b]
  );
  return row;
};

exports.revenueMonthly = (from, to) => {
  const [a, b] = range(from, to);
  return q(`SELECT DATE_FORMAT(paid_at, '%Y-%m') AS ym, SUM(amount) AS total FROM payments
            WHERE paid_at BETWEEN ? AND ? GROUP BY ym ORDER BY ym`, [a, b]);
};

exports.byService = (from, to) => {
  const [a, b] = range(from, to);
  return q(`SELECT COALESCE(s.name, 'Tjetër') AS name, SUM(p.amount) AS total, COUNT(DISTINCT i.id) AS invoices
            FROM payments p JOIN invoices i ON i.id = p.invoice_id
            LEFT JOIN appointments ap ON ap.id = i.appointment_id
            LEFT JOIN services s ON s.id = ap.service_id
            WHERE p.paid_at BETWEEN ? AND ? GROUP BY name ORDER BY total DESC LIMIT 8`, [a, b]);
};

exports.byDentist = (from, to) => {
  const [a, b] = range(from, to);
  return q(`SELECT u.id, u.full_name AS name,
              (SELECT COUNT(*) FROM appointments x WHERE x.dentist_id = u.id AND x.status = 'completed'
                 AND x.appointment_date BETWEEN ? AND ?) AS completed,
              (SELECT COALESCE(SUM(p.amount), 0) FROM payments p
                 JOIN invoices i ON i.id = p.invoice_id JOIN appointments ap ON ap.id = i.appointment_id
                 WHERE ap.dentist_id = u.id AND p.paid_at BETWEEN ? AND ?) AS revenue
            FROM users u WHERE u.role = 'dentist' ORDER BY revenue DESC, completed DESC`, [a, b, a, b]);
};

exports.topPatients = (from, to) => {
  const [a, b] = range(from, to);
  return q(`SELECT pt.id, CONCAT(pt.first_name, ' ', pt.last_name) AS name, SUM(p.amount) AS total, COUNT(*) AS payments
            FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN patients pt ON pt.id = i.patient_id
            WHERE p.paid_at BETWEEN ? AND ? GROUP BY pt.id ORDER BY total DESC LIMIT 5`, [a, b]);
};

exports.statusCounts = (from, to) => {
  const [a, b] = range(from, to);
  return q('SELECT status, COUNT(*) AS count FROM appointments WHERE appointment_date BETWEEN ? AND ? GROUP BY status', [a, b]);
};

exports.outstanding = () => q(
  `SELECT i.id, i.invoice_number, CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
          i.amount, i.paid_amount, (i.amount - i.paid_amount) AS due, i.created_at
   FROM invoices i JOIN patients p ON p.id = i.patient_id
   WHERE i.amount > i.paid_amount ORDER BY due DESC LIMIT 8`);
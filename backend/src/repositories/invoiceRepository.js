const db = require('../config/db');

const BASE = `
  SELECT i.*, CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
    (i.amount - i.paid_amount) AS due,
    s.name AS service_name, a.appointment_date
  FROM invoices i
  JOIN patients p ON p.id = i.patient_id
  LEFT JOIN appointments a ON a.id = i.appointment_id
  LEFT JOIN services s ON s.id = a.service_id`;

exports.findAll = async ({ patientId, status, search } = {}) => {
  const where = [];
  const params = [];
  if (patientId) { where.push('i.patient_id = ?'); params.push(patientId); }
  if (status) { where.push('i.status = ?'); params.push(status); }
  if (search) {
    where.push("(CONCAT(p.first_name, ' ', p.last_name) LIKE ? OR i.invoice_number LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  const [rows] = await db.query(`${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY i.created_at DESC, i.id DESC`, params);
  return rows;
};

exports.findById = async (id) => (await db.query(`${BASE} WHERE i.id = ?`, [id]))[0][0];
exports.findByAppointment = async (appointmentId) => (await db.query(`${BASE} WHERE i.appointment_id = ?`, [appointmentId]))[0][0];

exports.create = async ({ patient_id, appointment_id, amount }) => {
  // invoice_number eshte VARCHAR(20): numri i pergjithshëm vendoset pasi dihet ID-ja
  const tmp = `T${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const [r] = await db.query(
    'INSERT INTO invoices (invoice_number, patient_id, appointment_id, amount) VALUES (?, ?, ?, ?)',
    [tmp, patient_id, appointment_id || null, amount]
  );
  const number = `INV-${new Date().getFullYear()}-${String(r.insertId).padStart(4, '0')}`;
  await db.query('UPDATE invoices SET invoice_number = ? WHERE id = ?', [number, r.insertId]);
  return r.insertId;
};

exports.setAmount = (id, amount) => db.query('UPDATE invoices SET amount = ? WHERE id = ?', [amount, id]);
exports.setPaid = (id, paid, status) => db.query('UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?', [paid, status, id]);
exports.remove = (id) => db.query('DELETE FROM invoices WHERE id = ?', [id]);

exports.payments = async (invoiceId) => (await db.query(
  'SELECT * FROM payments WHERE invoice_id = ? ORDER BY paid_at DESC, id DESC', [invoiceId]))[0];
exports.sumPaid = async (invoiceId) => Number((await db.query(
  'SELECT COALESCE(SUM(amount), 0) AS s FROM payments WHERE invoice_id = ?', [invoiceId]))[0][0].s);
exports.addPayment = (invoiceId, amount, method, userId) => db.query(
  'INSERT INTO payments (invoice_id, amount, method, created_by) VALUES (?, ?, ?, ?)', [invoiceId, amount, method, userId || null]);
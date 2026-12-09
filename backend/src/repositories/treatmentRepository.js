const db = require('../config/db');

exports.findByAppointment = async (appointmentId) => (await db.query(
  'SELECT * FROM treatments WHERE appointment_id = ? ORDER BY id', [appointmentId]))[0];

exports.create = async (t) => (await db.query(
  'INSERT INTO treatments (appointment_id, name, tooth_number, price, description) VALUES (?, ?, ?, ?, ?)',
  [t.appointment_id, t.name, t.tooth_number || null, t.price, t.description || null]))[0].insertId;

exports.remove = (id, appointmentId) => db.query('DELETE FROM treatments WHERE id = ? AND appointment_id = ?', [id, appointmentId]);
exports.total = async (appointmentId) => Number((await db.query(
  'SELECT COALESCE(SUM(price), 0) AS s FROM treatments WHERE appointment_id = ?', [appointmentId]))[0][0].s);
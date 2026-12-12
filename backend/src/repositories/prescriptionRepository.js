const db = require('../config/db');

const BASE = `
  SELECT r.*,
         CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
         u.full_name AS dentist_name
  FROM prescriptions r
  JOIN patients p ON p.id = r.patient_id
  JOIN users u ON u.id = r.dentist_id`;

exports.findAll = async ({ patientId, dentistId } = {}) => {
  const where = [];
  const params = [];
  if (patientId) { where.push('r.patient_id = ?'); params.push(patientId); }
  if (dentistId) { where.push('r.dentist_id = ?'); params.push(dentistId); }
  const [rows] = await db.query(
    `${BASE} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY r.created_at DESC, r.id DESC`,
    params
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query(`${BASE} WHERE r.id = ?`, [id]);
  return rows[0];
};

exports.create = async (r) => {
  const [res] = await db.query(
    'INSERT INTO prescriptions (patient_id, dentist_id, appointment_id, medication, dosage, instructions) VALUES (?, ?, ?, ?, ?, ?)',
    [r.patient_id, r.dentist_id, r.appointment_id || null, r.medication, r.dosage || null, r.instructions || null]
  );
  return res.insertId;
};

exports.remove = async (id) => {
  await db.query('DELETE FROM prescriptions WHERE id = ?', [id]);
};

// a ka dentisti te pakten nje termin me kete pacient
exports.dentistHasPatient = async (dentistId, patientId) => {
  const [rows] = await db.query(
    'SELECT 1 FROM appointments WHERE dentist_id = ? AND patient_id = ? LIMIT 1',
    [dentistId, patientId]
  );
  return rows.length > 0;
};
exports.findPatientsOfDentist = async (dentistId) => {
  const [rows] = await db.query(
    `SELECT DISTINCT p.id, p.first_name, p.last_name
     FROM patients p
     JOIN appointments a ON a.patient_id = p.id
     WHERE a.dentist_id = ?
     ORDER BY p.last_name, p.first_name`,
    [dentistId]
  );
  return rows;
};
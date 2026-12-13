const db = require('../config/db');

const BASE = `
  SELECT r.*, CONCAT(p.first_name, ' ', p.last_name) AS patient_name, u.full_name AS dentist_name
  FROM reviews r
  JOIN patients p ON p.id = r.patient_id
  JOIN users u ON u.id = r.dentist_id`;

exports.findAll = async () => {
  const [rows] = await db.query(`${BASE} ORDER BY r.created_at DESC`);
  return rows;
};

exports.findPublic = async () => {
  const [rows] = await db.query(
    `SELECT r.id, r.rating, r.comment, CONCAT(p.first_name, ' ', LEFT(p.last_name, 1), '.') AS patient_name,
            u.full_name AS dentist_name
     FROM reviews r
     JOIN patients p ON p.id = r.patient_id
     JOIN users u ON u.id = r.dentist_id
     WHERE r.is_public = 1 ORDER BY r.created_at DESC LIMIT 6`
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query(`${BASE} WHERE r.id = ?`, [id]);
  return rows[0];
};

exports.create = async (r) => {
  const [res] = await db.query(
    'INSERT INTO reviews (patient_id, dentist_id, rating, comment, is_public) VALUES (?, ?, ?, ?, ?)',
    [r.patient_id, r.dentist_id, r.rating, r.comment || null, r.is_public]
  );
  return res.insertId;
};

exports.update = async (id, r) => {
  await db.query(
    'UPDATE reviews SET patient_id=?, dentist_id=?, rating=?, comment=?, is_public=? WHERE id=?',
    [r.patient_id, r.dentist_id, r.rating, r.comment || null, r.is_public, id]
  );
};

exports.remove = async (id) => {
  await db.query('DELETE FROM reviews WHERE id = ?', [id]);
};
exports.findByPatient = async (patientId) => {
  const [rows] = await db.query(`${BASE} WHERE r.patient_id = ? ORDER BY r.created_at DESC`, [patientId]);
  return rows;
};

exports.findByPatientAndDentist = async (patientId, dentistId) => {
  const [rows] = await db.query('SELECT * FROM reviews WHERE patient_id = ? AND dentist_id = ? LIMIT 1', [patientId, dentistId]);
  return rows[0];
};

// a ka pacienti te pakten nje termin te perfunduar tek ky dentist
exports.hasCompleted = async (patientId, dentistId) => {
  const [rows] = await db.query(
    "SELECT 1 FROM appointments WHERE patient_id = ? AND dentist_id = ? AND status = 'completed' LIMIT 1",
    [patientId, dentistId]
  );
  return rows.length > 0;
};
exports.findOwned = async (id, patientId) => {
  const [rows] = await db.query('SELECT * FROM reviews WHERE id = ? AND patient_id = ?', [id, patientId]);
  return rows[0];
};
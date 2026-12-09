const db = require('../config/db');

exports.findAll = async (search = '') => {
  const like = `%${search}%`;
  const [rows] = await db.query(
    `SELECT * FROM patients
     WHERE first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?
     ORDER BY created_at DESC`,
    [like, like, like, like]
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM patients WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async (p) => {
  const [r] = await db.query(
    `INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, medical_notes, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.first_name, p.last_name, p.date_of_birth || null, p.gender || null, p.phone || null,
     p.email || null, p.address || null, p.medical_notes || null, p.user_id || null]
  );
  return r.insertId;
};

exports.update = async (id, p) => {
  await db.query(
    `UPDATE patients SET first_name=?, last_name=?, date_of_birth=?, gender=?, phone=?, email=?, address=?, medical_notes=?
     WHERE id = ?`,
    [p.first_name, p.last_name, p.date_of_birth || null, p.gender || null, p.phone || null,
     p.email || null, p.address || null, p.medical_notes || null, id]
  );
};

exports.updateContact = async (userId, { first_name, last_name, phone, email }) => {
  await db.query('UPDATE patients SET first_name=?, last_name=?, phone=?, email=? WHERE user_id=?',
    [first_name, last_name, phone || null, email || null, userId]);
};

exports.remove = async (id) => {
  await db.query('DELETE FROM patients WHERE id = ?', [id]);
};

exports.findByUserId = async (userId) => {
  const [rows] = await db.query('SELECT * FROM patients WHERE user_id = ?', [userId]);
  return rows[0];
};
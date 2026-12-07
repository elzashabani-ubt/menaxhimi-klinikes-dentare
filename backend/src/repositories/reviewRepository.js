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

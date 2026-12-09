const db = require('../config/db');

exports.findAll = async ({ onlyActive = false } = {}) => {
  const [rows] = await db.query(`SELECT * FROM faqs ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, id`);
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM faqs WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async (f) => {
  const [r] = await db.query(
    'INSERT INTO faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, ?)',
    [f.question, f.answer, f.sort_order, f.is_active]
  );
  return r.insertId;
};

exports.update = async (id, f) => {
  await db.query('UPDATE faqs SET question=?, answer=?, sort_order=?, is_active=? WHERE id=?',
    [f.question, f.answer, f.sort_order, f.is_active, id]);
};

exports.remove = async (id) => {
  await db.query('DELETE FROM faqs WHERE id = ?', [id]);
};
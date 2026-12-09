const db = require('../config/db');

exports.findAll = async ({ onlyActive = false } = {}) => {
  const [rows] = await db.query(
    `SELECT * FROM equipment ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, id`
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM equipment WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async (e) => {
  const [r] = await db.query(
    'INSERT INTO equipment (title, description, icon, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
    [e.title, e.description || null, e.icon || null, e.image_url || null, e.sort_order, e.is_active]
  );
  return r.insertId;
};

exports.update = async (id, e) => {
  await db.query(
    'UPDATE equipment SET title=?, description=?, icon=?, image_url=?, sort_order=?, is_active=? WHERE id=?',
    [e.title, e.description || null, e.icon || null, e.image_url || null, e.sort_order, e.is_active, id]
  );
};

exports.remove = async (id) => {
  await db.query('DELETE FROM equipment WHERE id = ?', [id]);
};
const db = require('../config/db');

exports.findAll = async ({ onlyActive = false } = {}) => {
  const [rows] = await db.query(`SELECT * FROM services ${onlyActive ? 'WHERE is_active = 1' : ''} ORDER BY name`);
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM services WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async (s) => {
  const [r] = await db.query(
    'INSERT INTO services (name, description, price, duration_min, icon, is_active) VALUES (?, ?, ?, ?, ?, ?)',
    [s.name, s.description || null, s.price, s.duration_min, s.icon || null, s.is_active]
  );
  return r.insertId;
};

exports.update = async (id, s) => {
  await db.query(
    'UPDATE services SET name=?, description=?, price=?, duration_min=?, icon=?, is_active=? WHERE id=?',
    [s.name, s.description || null, s.price, s.duration_min, s.icon || null, s.is_active, id]
  );
};

exports.remove = async (id) => {
  await db.query('DELETE FROM services WHERE id = ?', [id]);
};

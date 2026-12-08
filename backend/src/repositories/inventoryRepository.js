const db = require('../config/db');

exports.findAll = async () => {
  const [rows] = await db.query('SELECT * FROM inventory_items ORDER BY name');
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM inventory_items WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async (i) => {
  const [r] = await db.query(
    'INSERT INTO inventory_items (name, category, quantity, reorder_level, unit_price) VALUES (?, ?, ?, ?, ?)',
    [i.name, i.category || null, i.quantity, i.reorder_level, i.unit_price]
  );
  return r.insertId;
};

exports.update = async (id, i) => {
  await db.query(
    'UPDATE inventory_items SET name=?, category=?, quantity=?, reorder_level=?, unit_price=? WHERE id=?',
    [i.name, i.category || null, i.quantity, i.reorder_level, i.unit_price, id]
  );
};

exports.remove = async (id) => {
  await db.query('DELETE FROM inventory_items WHERE id = ?', [id]);
};

const db = require('../config/db');

exports.create = async ({ name, email, subject, message }) => {
  const [r] = await db.query(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [name, email, subject, message]
  );
  return r.insertId;
};

exports.findAll = async () => {
  const [rows] = await db.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM contact_messages WHERE id = ?', [id]);
  return rows[0];
};

exports.remove = async (id) => {
  await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
};

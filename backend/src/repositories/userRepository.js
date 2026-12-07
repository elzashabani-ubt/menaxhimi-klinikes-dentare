const db = require('../config/db');

exports.findByEmail = async (email) => {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

exports.findDentists = async () => {
  const [rows] = await db.query("SELECT id, full_name FROM users WHERE role = 'dentist' AND is_active = 1 ORDER BY full_name");
  return rows;
};

exports.create = async ({ full_name, email, phone, password_hash, role }) => {
  const [r] = await db.query(
    'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [full_name, email, phone || null, password_hash, role]
  );
  return r.insertId;
};

exports.findAll = async () => {
  const [rows] = await db.query('SELECT id, full_name, email, phone, role, is_active, created_at FROM users ORDER BY created_at DESC');
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = ?', [id]);
  return rows[0];
};

exports.update = async (id, { full_name, email, role, password_hash }) => {
  if (password_hash) {
    await db.query('UPDATE users SET full_name=?, email=?, role=?, password_hash=? WHERE id=?',
      [full_name, email, role, password_hash, id]);
  } else {
    await db.query('UPDATE users SET full_name=?, email=?, role=? WHERE id=?', [full_name, email, role, id]);
  }
};

exports.remove = async (id) => {
  await db.query('DELETE FROM users WHERE id = ?', [id]);
};

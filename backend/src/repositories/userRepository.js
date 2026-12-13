const db = require('../config/db');

const PUBLIC_COLS = 'id, full_name, email, phone, role, is_active, specialty, bio, photo_url, created_at';

exports.findByEmail = async (email) => {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

exports.findDentists = async () => {
  const [rows] = await db.query("SELECT id, full_name FROM users WHERE role = 'dentist' AND is_active = 1 ORDER BY full_name");
  return rows;
};

exports.create = async (u) => {
  const [r] = await db.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role, is_active, specialty, bio, photo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [u.full_name, u.email, u.phone || null, u.password_hash, u.role,
     u.is_active === undefined ? 1 : u.is_active, u.specialty || null, u.bio || null, u.photo_url || null]
  );
  return r.insertId;
};

exports.findAll = async () => {
  const [rows] = await db.query(`SELECT ${PUBLIC_COLS} FROM users ORDER BY created_at DESC`);
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query(`SELECT ${PUBLIC_COLS} FROM users WHERE id = ?`, [id]);
  return rows[0];
};

exports.update = async (id, u) => {
  const sets = ['full_name=?', 'email=?', 'phone=?', 'role=?', 'is_active=?', 'specialty=?', 'bio=?', 'photo_url=?'];
  const params = [u.full_name, u.email, u.phone || null, u.role, u.is_active,
                  u.specialty || null, u.bio || null, u.photo_url || null];
  if (u.password_hash) { sets.push('password_hash=?'); params.push(u.password_hash); }
  params.push(id);
  await db.query(`UPDATE users SET ${sets.join(', ')} WHERE id=?`, params);
};

exports.remove = async (id) => {
  await db.query('DELETE FROM users WHERE id = ?', [id]);
};

exports.findWithHash = async (id) => {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

exports.updateProfile = async (id, u) => {
  await db.query(
    'UPDATE users SET full_name=?, email=?, phone=?, specialty=?, bio=?, photo_url=? WHERE id=?',
    [u.full_name, u.email, u.phone || null, u.specialty || null, u.bio || null, u.photo_url || null, id]
  );
};

exports.setPassword = async (id, hash) => {
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]);
};
exports.createReset = async (userId, codeHash, expiresAt) => {
  await db.query('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0', [userId]);
  await db.query('INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES (?, ?, ?)', [userId, codeHash, expiresAt]);
};

exports.findActiveReset = async (userId) => {
  const [rows] = await db.query(
    'SELECT * FROM password_resets WHERE user_id = ? AND used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
    [userId]
  );
  return rows[0];
};

exports.addResetAttempt = async (id) => {
  await db.query('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?', [id]);
};

exports.markResetUsed = async (id) => {
  await db.query('UPDATE password_resets SET used = 1 WHERE id = ?', [id]);
};
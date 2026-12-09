const db = require('../config/db');

exports.getAll = async () => {
  const [rows] = await db.query('SELECT setting_key, setting_value FROM site_settings');
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
};

exports.upsert = async (key, value) => {
  await db.query(
    'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
    [key, value]
  );
};
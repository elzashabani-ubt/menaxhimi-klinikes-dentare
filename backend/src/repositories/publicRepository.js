const db = require('../config/db');

exports.stats = async () => {
  const [[row]] = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM patients) AS patients,
       (SELECT COUNT(*) FROM users WHERE role = 'dentist' AND is_active = 1) AS dentists,
       (SELECT COUNT(*) FROM appointments WHERE status = 'completed') AS completed,
       (SELECT COUNT(*) FROM services WHERE is_active = 1) AS services,
       (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE is_public = 1) AS rating`
  );
  return row;
};

exports.team = async () => {
  const [rows] = await db.query(
    "SELECT id, full_name, specialty, bio, photo_url FROM users WHERE role = 'dentist' AND is_active = 1 ORDER BY full_name"
  );
  return rows;
};
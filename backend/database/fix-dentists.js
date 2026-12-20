require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

(async () => {
  const hash = await bcrypt.hash('Dentist1234', 10);
  await db.query("UPDATE users SET password_hash = ? WHERE email IN ('blerta@dentacare.com', 'driton@dentacare.com')", [hash]);
  await db.query("UPDATE users SET is_active = 0 WHERE email IN ('elira@clinic.com', 'besnik@clinic.com')");
  await db.query("UPDATE users SET is_active = 1 WHERE email IN ('dentist@clinic.com', 'blerta@dentacare.com', 'driton@dentacare.com')");
  const [rows] = await db.query("SELECT full_name, email, is_active FROM users WHERE role = 'dentist'");
  console.table(rows);
  process.exit(0);
})();

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

const DENTISTS = [
  ['Dr. Arben Krasniqi', 'dentist@clinic.com', 'Stomatologji e p\u00ebrgjithshme'],
  ['Dr. Blerta Hoxha', 'blerta@dentacare.com', 'Ortodonci'],
  ['Dr. Driton Berisha', 'driton@dentacare.com', 'Kirurgji orale'],
];

(async () => {
  const hash = await bcrypt.hash('Dentist1234', 10);
  const emails = DENTISTS.map((d) => d[1]);

  // krijo ose perditeso 3 dentistet
  for (const [name, email, spec] of DENTISTS) {
    const [r] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (r.length) {
      await db.query("UPDATE users SET full_name = ?, specialty = ?, role = 'dentist', is_active = 1 WHERE email = ?", [name, spec, email]);
    } else {
      await db.query("INSERT INTO users (full_name, email, password_hash, role, specialty, is_active) VALUES (?, ?, ?, 'dentist', ?, 1)", [name, email, hash, spec]);
    }
  }
  // fjalekalimi per Blerten e Ditonin
  await db.query("UPDATE users SET password_hash = ? WHERE email IN ('blerta@dentacare.com', 'driton@dentacare.com')", [hash]);

  // cakto te gjithe dentistet e tjere
  await db.query("UPDATE users SET is_active = 0 WHERE role = 'dentist' AND email NOT IN (?)", [emails]);

  const [rows] = await db.query("SELECT full_name, email, specialty, is_active FROM users WHERE role = 'dentist'");
  console.table(rows);
  process.exit(0);
})();

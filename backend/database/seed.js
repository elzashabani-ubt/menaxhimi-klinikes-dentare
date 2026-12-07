require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

(async () => {
  const users = [
    ['Administratori', 'admin@clinic.com', 'Admin1234', 'admin'],
    ['Dr. Arben Krasniqi', 'dentist@clinic.com', 'Dentist1234', 'dentist'],
    ['Recepsioni', 'reception@clinic.com', 'Reception1234', 'receptionist'],
  ];
  for (const [name, email, pass, role] of users) {
    const hash = await bcrypt.hash(pass, 10);
    await db.query(
      'INSERT IGNORE INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, role]
    );
  }
  console.log('Perdoruesit fillestare u shtuan.');
  process.exit(0);
})();

// Te dhena demo (pacientë, termine, fatura, pagesa, vleresime) qe paneli dhe grafikët te kenë çfarë të shfaqin.
// Perdorimi:  npm run seed:demo        (nuk ekzekutohet nese ka tashme pacientë)
//             npm run seed:demo -- --force
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const migrate = require('./migrate');
const db = require('../src/config/db');

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}:00`;

const NAMES = [
  ['Arta', 'Berisha'], ['Blerim', 'Krasniqi'], ['Drita', 'Gashi'], ['Endrit', 'Hoxha'], ['Fjolla', 'Morina'], ['Gent', 'Rama'],
  ['Hana', 'Shala'], ['Ilir', 'Dervishi'], ['Jeta', 'Bytyqi'], ['Kushtrim', 'Aliu'], ['Lirije', 'Kelmendi'], ['Mentor', 'Ismaili'],
  ['Nora', 'Thaçi'], ['Orges', 'Zeqiri'], ['Pranvera', 'Sylejmani'], ['Qendrim', 'Bajrami'], ['Rina', 'Mustafa'], ['Shpend', 'Haliti'],
  ['Teuta', 'Rexhepi'], ['Urim', 'Jashari'], ['Vesa', 'Kastrati'], ['Windi', 'Osmani'], ['Xhevat', 'Prenku'], ['Yllka', 'Selimi'],
];
const NOTES = ['Kontroll rutinë', 'Dhimbje dhëmbi', 'Pastrim', 'Rivlerësim', 'Konsultë', ''];

(async () => {
  await migrate();
  const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM patients');
  if (n > 5 && !process.argv.includes('--force')) {
    console.log('Ka tashme pacientë. Përdor "npm run seed:demo -- --force" për t\'i shtuar prapë.');
    process.exit(0);
  }

  // dentistet shtese
  const hash = await bcrypt.hash('Dentist1234', 10);
  for (const [name, email, spec] of [
    ['Dr. Elira Hoxha', 'elira@clinic.com', 'Ortodont'], ['Dr. Besnik Gashi', 'besnik@clinic.com', 'Kirurg oral'],
  ]) {
    await db.query("INSERT IGNORE INTO users (full_name, email, password_hash, role, specialty) VALUES (?, ?, ?, 'dentist', ?)", [name, email, hash, spec]);
  }
  await db.query("UPDATE users SET specialty = COALESCE(specialty, 'Dentist i përgjithshëm') WHERE role = 'dentist'");
  const [dentists] = await db.query("SELECT id FROM users WHERE role = 'dentist' AND is_active = 1");
  const [services] = await db.query('SELECT id, title_sq AS name, price, duration_minutes AS duration_min FROM services WHERE is_active = 1');
  const [[admin]] = await db.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");

  const now = new Date();
  // pacientet: te regjistruar gradualisht gjate 12 muajve
  const patientIds = [];
  for (let i = 0; i < NAMES.length; i++) {
    const [first, last] = NAMES[i];
    const fullName = `${first} ${last}`;
    const created = new Date(now.getFullYear(), now.getMonth() - Math.floor((i / NAMES.length) * 12), 1 + Math.floor(rnd() * 26), 9);
    const [r] = await db.query(
      'INSERT INTO patients (full_name, phone, email, gender, created_at) VALUES (?, ?, ?, ?, ?)',
      [fullName, `+383 44 ${String(100000 + Math.floor(rnd() * 899999))}`, `${first}.${last}@example.com`.toLowerCase(), i % 2 ? 'M' : 'F', fmt(created)]
    );
    patientIds.push({ id: r.insertId, fullName, created });
  }

  const used = new Set();
  let appts = 0, invoices = 0;
  const TOTAL = 79;
  for (let i = 0; i < TOTAL; i++) {
    const p = pick(patientIds);
    const dentist = pick(dentists).id;
    const service = pick(services);
    // data: nga fillimi i regjistrimit te pacientit deri ~3 jave ne te ardhmen
    const span = Math.max(1, (now.getTime() + 21 * 864e5 - p.created.getTime()) / 864e5);
    const when = new Date(p.created.getTime() + rnd() * span * 864e5);
    when.setHours(9 + Math.floor(rnd() * 9), pick([0, 30]), 0, 0);
    if (when.getDay() === 0) when.setDate(when.getDate() + 1);
    const slot = `${dentist}-${fmt(when)}`;
    if (used.has(slot)) { i--; continue; }
    used.add(slot);

    const past = when < now;
    const status = past ? pick(['completed', 'completed', 'completed', 'completed', 'completed', 'cancelled', 'no_show']) : pick(['pending', 'confirmed']);
    const price = Number(service.price);
    const [ar] = await db.query(
      `INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, status, estimated_cost, notes_sq, created_by_user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.id,
        dentist,
        service.id,
        fmtDate(when),
        fmtTime(when),
        status,
        price,
        pick(NOTES) || null,
        admin ? admin.id : null,
        fmt(new Date(when.getTime() - 3 * 864e5)),
      ]
    );
    appts++;

    if (status === 'completed') {
      const [ir] = await db.query('INSERT INTO invoices (invoice_number, patient_id, appointment_id, amount, created_at) VALUES (?, ?, ?, ?, ?)',
        [`TMP-${ar.insertId}`, p.id, ar.insertId, price, fmt(when)]);
      await db.query('UPDATE invoices SET invoice_number = ? WHERE id = ?', [`INV-${when.getFullYear()}-${String(ir.insertId).padStart(4, '0')}`, ir.insertId]);
      const roll = rnd();
      const paid = roll < 0.7 ? price : roll < 0.85 ? Math.round(price * 0.5 * 100) / 100 : 0;
      if (paid > 0) {
        await db.query('INSERT INTO payments (invoice_id, amount, method, paid_at, created_by) VALUES (?, ?, ?, ?, ?)',
          [ir.insertId, paid, pick(['cash', 'card', 'transfer']), fmt(when), admin ? admin.id : null]);
      }
      await db.query('UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?',
        [paid, paid >= price ? 'paid' : paid > 0 ? 'partially_paid' : 'unpaid', ir.insertId]);
      invoices++;
      if (rnd() < 0.2) {
        await db.query('INSERT INTO reviews (patient_name, rating, comment_sq, is_approved) VALUES (?, ?, ?, 1)',
          [p.fullName, pick([4, 5, 5]), pick(['Staf shumë profesional!', 'Pa dhimbje dhe shumë i kujdesshëm.', 'Klinikë e pastër dhe moderne.', 'Rekomandoj me zemër.'])]);
      }
    }
  }
  console.log(`Demo u shtua: ${patientIds.length} pacientë, ${appts} termine, ${invoices} fatura.`);
  process.exit(0);
})().catch((e) => { console.error('Seed demo dështoi:', e.message); process.exit(1); });
// Ekzekuton automatikisht migrimet qe mungojne (nje here secila).
// Perdoret nga server.js gjate startimit dhe nga "npm run migrate".
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const FILES = ['schema.sql', 'migration_phase1.sql', 'migration_phase2_content.sql', 'migration_phase3_finance.sql'];
const DB = process.env.DB_NAME || 'dental_clinic';

// heq CREATE DATABASE / USE nga skedaret: lidhja zgjedh vete databazen
const clean = (sql) => sql
  .split(/\r?\n/)
  .filter((l) => !/^\s*(USE\s|CREATE\s+DATABASE\s)/i.test(l))
  .join('\n');


// ---- ekzekutim i durueshem: kalon ate qe ekziston tashme ----
const IGNORE = new Set(['ER_DUP_FIELDNAME', 'ER_TABLE_EXISTS_ERROR', 'ER_DUP_KEYNAME', 'ER_FK_DUP_NAME',
  'ER_CANT_DROP_FIELD_OR_KEY', 'ER_MULTIPLE_PRI_KEY', 'ER_DUP_CONSTRAINT_NAME']);

// ndan skedarin SQL ne komanda (respekton thonjezat)
function splitSql(sql) {
  const text = sql.split(/\r?\n/).filter((l) => !/^\s*--/.test(l)).join('\n');
  const out = [];
  let cur = '', q = null;
  for (const ch of text) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; cur += ch; continue; }
    if (ch === ';') { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// ndan nje liste ndryshimesh ALTER me presje (jo ato brenda kllapave)
function splitTop(str) {
  const parts = [];
  let depth = 0, cur = '', q = null;
  for (const ch of str) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

async function exists(conn, sql, params) {
  const [rows] = await conn.query(sql, params);
  return rows.length > 0;
}

// heq nga ALTER TABLE ndryshimet qe ekzistojne (kolona, indeks, kufizim)
async function trimAlter(conn, stmt) {
  const m = stmt.match(/^ALTER\s+TABLE\s+`?(\w+)`?\s+([\s\S]+)$/i);
  if (!m) return stmt;
  const [, table, rest] = m;
  const keep = [];
  for (const clause of splitTop(rest)) {
    let skip = false;
    const col = clause.match(/^ADD\s+(?:COLUMN\s+)?`?(\w+)`?/i);
    const named = clause.match(/^ADD\s+(?:CONSTRAINT|(?:UNIQUE\s+)?(?:INDEX|KEY))\s+`?(\w+)`?/i);
    if (named) {
      skip = await exists(conn,
        'SELECT 1 FROM information_schema.statistics WHERE table_schema = ? AND table_name = ? AND index_name = ? UNION ' +
        'SELECT 1 FROM information_schema.table_constraints WHERE table_schema = ? AND table_name = ? AND constraint_name = ?',
        [DB, table, named[1], DB, table, named[1]]);
    } else if (col && !/^ADD\s+(?:CONSTRAINT|FOREIGN|PRIMARY|UNIQUE|INDEX|KEY)/i.test(clause)) {
      skip = await exists(conn,
        'SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?',
        [DB, table, col[1]]);
    }
    if (!skip) keep.push(clause);
  }
  return keep.length ? `ALTER TABLE \`${table}\` ${keep.join(', ')}` : null;
}

async function runSql(conn, sql) {
  const skippedTables = new Set();
  for (const raw of splitSql(clean(sql))) {
    let stmt = raw;
    const ins = stmt.match(/^INSERT\s+(?:IGNORE\s+)?INTO\s+`?(\w+)`?/i);
    if (ins && skippedTables.has(ins[1])) continue; // tabela ekzistonte: mos dyfisho te dhenat fillestare
    if (/^ALTER\s+TABLE/i.test(stmt)) { stmt = await trimAlter(conn, stmt); if (!stmt) continue; }
    try {
      await conn.query(stmt);
    } catch (err) {
      if (!IGNORE.has(err.code)) throw new Error(`${err.message}\n  ne komanden: ${stmt.slice(0, 90).replace(/\s+/g, ' ')}...`);
      const t = stmt.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?(\w+)`?/i);
      if (t) skippedTables.add(t[1]);
    }
  }
}

async function tableExists(conn, name) {
  const [rows] = await conn.query(
    'SELECT 1 FROM information_schema.tables WHERE table_schema = ? AND table_name = ?', [DB, name]
  );
  return rows.length > 0;
}

async function seedUsers(conn) {
  const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM users');
  if (n > 0) return;
  const users = [
    ['Administratori', 'admin@clinic.com', 'Admin1234', 'admin'],
    ['Dr. Arben Krasniqi', 'dentist@clinic.com', 'Dentist1234', 'dentist'],
    ['Recepsioni', 'reception@clinic.com', 'Reception1234', 'receptionist'],
  ];
  for (const [name, email, pass, role] of users) {
    await conn.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, await bcrypt.hash(pass, 10), role]
    );
  }
  console.log('[migrate] U krijuan perdoruesit fillestare (admin@clinic.com / Admin1234).');
}

async function migrate() {
  const base = {
    host: process.env.DB_HOST, port: process.env.DB_PORT,
    user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  };
  const root = await mysql.createConnection(base);
  await root.query(`CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await root.end();

  const conn = await mysql.createConnection({ ...base, database: DB });
  try {
    await conn.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(100) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)'
    );
    const [applied] = await conn.query('SELECT name FROM schema_migrations');
    const done = new Set(applied.map((r) => r.name));

    // databaza ekzistuese (migruar me dore para kesaj): shenoji si te kryera
    if (done.size === 0 && (await tableExists(conn, 'users'))) {
      const legacy = [['schema.sql', 'users'], ['migration_phase1.sql', 'services'], ['migration_phase2_content.sql', 'site_settings'], ['migration_phase3_finance.sql', 'payments']];
      for (const [file, table] of legacy) {
        if (await tableExists(conn, table)) { await conn.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]); done.add(file); }
      }
    }

    for (const file of FILES) {
      if (done.has(file)) continue;
      console.log(`[migrate] Duke ekzekutuar ${file} ...`);
      await runSql(conn, fs.readFileSync(path.join(__dirname, file), 'utf8'));
      await conn.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
    }
    await seedUsers(conn);
  } finally {
    await conn.end();
  }
}

module.exports = migrate;

if (require.main === module) {
  migrate().then(() => { console.log('[migrate] Gati.'); process.exit(0); })
    .catch((e) => { console.error('[migrate] Dështoi:', e.message); process.exit(1); });
}
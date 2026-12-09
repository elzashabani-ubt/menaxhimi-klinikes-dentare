const db = require('../config/db');

const BASE = `
  SELECT a.*,
    CONCAT(p.first_name, ' ', p.last_name) AS patient_name, p.phone AS patient_phone,
    u.full_name AS dentist_name,
    s.name AS service_name, s.price AS service_price,
    DATEDIFF(a.appointment_date, a.created_at) AS lead_days,
    (SELECT COUNT(*) FROM appointments x
       WHERE x.patient_id = a.patient_id AND x.id <> a.id AND x.status IN ('no_show', 'cancelled')) AS past_misses
  FROM appointments a
  JOIN patients p ON p.id = a.patient_id
  JOIN users u ON u.id = a.dentist_id
  LEFT JOIN services s ON s.id = a.service_id`;

exports.findAll = async ({ date, patientId, dentistId, status, search } = {}) => {
  const where = [];
  const params = [];
  if (date) { where.push('DATE(a.appointment_date) = ?'); params.push(date); }
  if (patientId) { where.push('a.patient_id = ?'); params.push(patientId); }
  if (dentistId) { where.push('a.dentist_id = ?'); params.push(dentistId); }
  if (status) { where.push('a.status = ?'); params.push(status); }
  if (search) {
    where.push("(CONCAT(p.first_name, ' ', p.last_name) LIKE ? OR a.reason LIKE ? OR s.name LIKE ?)");
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  const [rows] = await db.query(
    `${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.appointment_date DESC`,
    params
  );
  return rows;
};

exports.findRecent = async (limit = 6, { dentistId } = {}) => {
  const [rows] = await db.query(
    `${BASE} ${dentistId ? 'WHERE a.dentist_id = ?' : ''} ORDER BY a.appointment_date DESC LIMIT ?`,
    dentistId ? [dentistId, limit] : [limit]
  );
  return rows;
};

exports.findById = async (id) => {
  const [rows] = await db.query(`${BASE} WHERE a.id = ?`, [id]);
  return rows[0];
};

// Kontrollon nese dentisti ka termin tjeter qe mbivendoset
exports.hasConflict = async (dentistId, start, durationMin, excludeId = 0) => {
  const [rows] = await db.query(
    `SELECT id FROM appointments
     WHERE dentist_id = ? AND status NOT IN ('cancelled', 'no_show') AND id <> ?
       AND appointment_date < DATE_ADD(?, INTERVAL ? MINUTE)
       AND DATE_ADD(appointment_date, INTERVAL duration_min MINUTE) > ?`,
    [dentistId, excludeId, start, durationMin, start]
  );
  return rows.length > 0;
};

exports.create = async (a) => {
  const [r] = await db.query(
    `INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, duration_min, reason, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [a.patient_id, a.dentist_id, a.service_id || null, a.appointment_date, a.duration_min, a.reason || null, a.notes || null]
  );
  return r.insertId;
};

exports.update = async (id, a) => {
  await db.query(
    'UPDATE appointments SET appointment_date=?, status=?, reason=?, notes=? WHERE id=?',
    [a.appointment_date, a.status, a.reason || null, a.notes || null, id]
  );
};

exports.updateStatus = async (id, status) => {
  await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
};

exports.remove = async (id) => {
  await db.query('DELETE FROM appointments WHERE id = ?', [id]);
};
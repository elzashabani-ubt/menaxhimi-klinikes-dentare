const appointmentRepo = require('../repositories/appointmentRepository');
const patientRepo = require('../repositories/patientRepository');
const serviceRepo = require('../repositories/serviceRepository');
const userRepo = require('../repositories/userRepository');
const invoiceService = require('./invoiceService');
const AppError = require('../utils/AppError');

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'];

// Rrezik i vleresuar (heuristik) qe pacienti te mos paraqitet
const riskScore = (a) => {
  if (!['pending', 'confirmed'].includes(a.status)) return null;
  let risk = 15;
  risk += Math.min(Number(a.past_misses) * 20, 40);
  const lead = Number(a.lead_days) || 0;
  if (lead > 21) risk += 15;
  else if (lead > 7) risk += 8;
  const hour = new Date(String(a.appointment_date).replace(' ', 'T')).getHours();
  if (hour >= 17 || hour < 9) risk += 7;
  if (a.status === 'pending') risk += 10;
  return Math.max(5, Math.min(95, risk));
};

const decorate = (a) => ({ ...a, risk: riskScore(a) });

// Kush ka te drejte te shohe cilat termine
const scopeFor = async (user) => {
  if (user.role === 'patient') {
    const p = await patientRepo.findByUserId(user.id);
    return { patientId: p ? p.id : -1 };
  }
  if (user.role === 'dentist') return { dentistId: user.id };
  return {};
};

exports.list = async (user, filters) => {
  const rows = await appointmentRepo.findAll({ ...filters, ...(await scopeFor(user)) });
  return rows.map(decorate);
};

exports.recent = async (user) => {
  const scope = user ? await scopeFor(user) : {};
  return (await appointmentRepo.findRecent(6, scope)).map(decorate);
};

exports.get = async (id, user) => {
  const a = await appointmentRepo.findById(id);
  if (!a) throw new AppError('Termini nuk u gjet', 404);
  const scope = await scopeFor(user);
  if ((scope.patientId && a.patient_id !== scope.patientId) || (scope.dentistId && a.dentist_id !== scope.dentistId)) {
    throw new AppError('Termini nuk u gjet', 404);
  }
  return decorate(a);
};

const checkWorkingHours = (when, durationMin) => {
  if (when.getDay() === 0) throw new AppError('Klinika nuk punon te dielen', 400);
  const startMin = when.getHours() * 60 + when.getMinutes();
  if (startMin < 8 * 60 || startMin + durationMin > 20 * 60) {
    throw new AppError('Termini duhet te jete brenda orarit te punes (08:00 - 20:00)', 400);
  }
};

exports.create = async (input, user) => {
  const data = { ...input };
  if (user.role === 'patient') {
    const p = await patientRepo.findByUserId(user.id);
    if (!p) throw new AppError('Profili i pacientit nuk u gjet', 404);
    data.patient_id = p.id;
  }
  if (!data.patient_id || !data.dentist_id || !data.appointment_date) {
    throw new AppError('Pacienti, dentisti dhe data jane te detyrueshme', 400);
  }
  if (!(await patientRepo.findById(data.patient_id))) throw new AppError('Pacienti nuk ekziston', 404);
  const dentist = await userRepo.findById(data.dentist_id);
  if (!dentist || dentist.role !== 'dentist') throw new AppError('Dentisti nuk ekziston', 404);

  const when = new Date(String(data.appointment_date).replace(' ', 'T'));
  if (Number.isNaN(when.getTime())) throw new AppError('Data e pavlefshme', 400);
  if (when < new Date()) throw new AppError('Data nuk mund te jete ne te kaluaren', 400);

  let duration = Number(data.duration_min) || 30;
  
  if (data.service_id) {
    const service = await serviceRepo.findById(data.service_id);
    if (!service) throw new AppError('Sherbimi nuk ekziston', 404);
    duration = service.duration_min;
  }
  checkWorkingHours(when, duration);
  if (await appointmentRepo.hasConflict(data.dentist_id, data.appointment_date, duration)) {
    throw new AppError('Dentisti ka tashme nje termin ne kete kohe', 409);
  }
  const id = await appointmentRepo.create({ ...data, duration_min: duration });
  return decorate(await appointmentRepo.findById(id));
};

exports.update = async (id, data, user) => {
  const existing = await exports.get(id, user);
  if (data.status && !STATUSES.includes(data.status)) throw new AppError('Statusi i pavlefshem', 400);
  const merged = {
    appointment_date: data.appointment_date || existing.appointment_date,
    status: data.status || existing.status,
    reason: data.reason ?? existing.reason,
    notes: data.notes ?? existing.notes,
  };
  if (Number.isNaN(new Date(String(merged.appointment_date).replace(' ', 'T')).getTime())) {
    throw new AppError('Data e pavlefshme', 400);
  }
    if (merged.appointment_date !== existing.appointment_date) {
    checkWorkingHours(new Date(String(merged.appointment_date).replace(' ', 'T')), existing.duration_min);
  }
  if (merged.appointment_date !== existing.appointment_date &&
      (await appointmentRepo.hasConflict(existing.dentist_id, merged.appointment_date, existing.duration_min, Number(id)))) {
    throw new AppError('Dentisti ka tashme nje termin ne kete kohe', 409);
  }
  await appointmentRepo.update(id, merged);
  if (merged.status === 'completed') await invoiceService.ensureForAppointment(id);
  return exports.get(id, user);
};

exports.changeStatus = async (id, status, user) => {
  await exports.get(id, user);
  if (!STATUSES.includes(status)) throw new AppError('Statusi i pavlefshem', 400);
  await appointmentRepo.updateStatus(id, status);
  if (status === 'completed') await invoiceService.ensureForAppointment(id);
  return exports.get(id, user);
};

exports.cancel = async (id, user) => {
  const a = await exports.get(id, user);
  if (!['pending', 'confirmed'].includes(a.status)) throw new AppError('Ky termin nuk mund te anulohet', 400);
  await appointmentRepo.updateStatus(id, 'cancelled');
  return exports.get(id, user);
};

exports.remove = async (id, user) => {
  await exports.get(id, user);
  await appointmentRepo.remove(id);
};

exports.freeSlots = async ({ dentist_id, date, service_id }) => {
  if (!dentist_id || !date) throw new AppError('Dentisti dhe data jane te detyrueshme', 400);
  let duration = 30;
  if (service_id) {
    const service = await serviceRepo.findById(service_id);
    if (!service) throw new AppError('Sherbimi nuk ekziston', 404);
    duration = service.duration_min;
  }
  const free = [];
  for (let i = 0; i < 24; i++) {
    const time = `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
    const when = new Date(`${date}T${time}`);
    if (when < new Date()) continue;
    try { checkWorkingHours(when, duration); } catch { continue; }
    if (!(await appointmentRepo.hasConflict(dentist_id, `${date} ${time}:00`, duration))) free.push(time);
  }
  return free;
};
const invoiceRepo = require('../repositories/invoiceRepository');
const treatmentRepo = require('../repositories/treatmentRepository');
const appointmentRepo = require('../repositories/appointmentRepository');
const patientRepo = require('../repositories/patientRepository');
const AppError = require('../utils/AppError');

const METHODS = ['cash', 'card', 'transfer'];
const round = (n) => Math.round(Number(n) * 100) / 100;

const statusFor = (amount, paid) => (amount > 0 && paid >= amount ? 'paid' : paid > 0 ? 'partially_paid' : 'unpaid');

// Rillogarit shumen e paguar dhe statusin nga pagesat
const recalc = async (id) => {
  const inv = await invoiceRepo.findById(id);
  if (!inv) return null;
  const paid = await invoiceRepo.sumPaid(id);
  await invoiceRepo.setPaid(id, paid, statusFor(Number(inv.amount), paid));
  return invoiceRepo.findById(id);
};

const scopeFilters = async (user, filters) => {
  if (user.role === 'patient') {
    const p = await patientRepo.findByUserId(user.id);
    return { ...filters, patientId: p ? p.id : -1 };
  }
  return filters;
};

exports.list = async (user, filters) => invoiceRepo.findAll(await scopeFilters(user, filters));

exports.get = async (id, user) => {
  const inv = await invoiceRepo.findById(id);
  if (!inv) throw new AppError('Fatura nuk u gjet', 404);
  if (user.role === 'patient') {
    const p = await patientRepo.findByUserId(user.id);
    if (!p || p.id !== inv.patient_id) throw new AppError('Fatura nuk u gjet', 404);
  }
  return { ...inv, payments: await invoiceRepo.payments(id) };
};

exports.create = async ({ patient_id, appointment_id, amount }) => {
  const value = round(amount);
  if (!patient_id) throw new AppError('Zgjidh pacientin', 400);
  if (!Number.isFinite(value) || value <= 0) throw new AppError('Shuma duhet te jete me e madhe se 0', 400);
  if (!(await patientRepo.findById(patient_id))) throw new AppError('Pacienti nuk ekziston', 404);
  if (appointment_id) {
    const a = await appointmentRepo.findById(appointment_id);
    if (!a || a.patient_id !== Number(patient_id)) throw new AppError('Termini nuk i perket ketij pacienti', 400);
    if (await invoiceRepo.findByAppointment(appointment_id)) throw new AppError('Ky termin ka tashme fature', 409);
  }
  return invoiceRepo.findById(await invoiceRepo.create({ patient_id, appointment_id, amount: value }));
};

exports.addPayment = async (id, { amount, method }, user) => {
  const inv = await invoiceRepo.findById(id);
  if (!inv) throw new AppError('Fatura nuk u gjet', 404);
  const value = round(amount);
  if (!Number.isFinite(value) || value <= 0) throw new AppError('Shuma e pageses eshte e pavlefshme', 400);
  if (value > round(inv.due) + 0.001) throw new AppError(`Shuma tejkalon borxhin (${round(inv.due).toFixed(2)})`, 400);
  await invoiceRepo.addPayment(id, value, METHODS.includes(method) ? method : 'cash', user.id);
  await recalc(id);
  return exports.get(id, user);
};

exports.remove = async (id) => {
  if (!(await invoiceRepo.findById(id))) throw new AppError('Fatura nuk u gjet', 404);
  await invoiceRepo.remove(id);
};

exports.ensureForAppointment = async (appointmentId) => {
  const existing = await invoiceRepo.findByAppointment(appointmentId);
  if (existing) return existing;
  const a = await appointmentRepo.findById(appointmentId);
  if (!a) return null;
  const amount = round((await treatmentRepo.total(appointmentId)) || a.service_price || 0);
  if (amount <= 0) return null;
  return invoiceRepo.findById(await invoiceRepo.create({ patient_id: a.patient_id, appointment_id: appointmentId, amount }));
};

exports.syncAmount = async (appointmentId) => {
  const inv = await invoiceRepo.findByAppointment(appointmentId);
  const total = round(await treatmentRepo.total(appointmentId));
  if (!inv) {
    const a = await appointmentRepo.findById(appointmentId);
    if (a && a.status === 'completed') await exports.ensureForAppointment(appointmentId);
    return;
  }
  if (total > 0) { await invoiceRepo.setAmount(inv.id, total); await recalc(inv.id); }
};
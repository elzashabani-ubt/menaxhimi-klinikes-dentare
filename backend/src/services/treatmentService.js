const treatmentRepo = require('../repositories/treatmentRepository');
const invoiceRepo = require('../repositories/invoiceRepository');
const appointmentService = require('./appointmentService');
const invoiceService = require('./invoiceService');
const AppError = require('../utils/AppError');

const bundle = async (appointmentId) => ({
  items: await treatmentRepo.findByAppointment(appointmentId),
  total: await treatmentRepo.total(appointmentId),
  invoice: (await invoiceRepo.findByAppointment(appointmentId)) || null,
});

exports.list = async (appointmentId, user) => {
  await appointmentService.get(appointmentId, user); 
  return bundle(appointmentId);
};

exports.add = async (appointmentId, data, user) => {
  await appointmentService.get(appointmentId, user);
  const price = Number(data.price);
  if (!data.name || !String(data.name).trim()) throw new AppError('Emri i trajtimit eshte i detyrueshem', 400);
  if (!Number.isFinite(price) || price < 0) throw new AppError('Cmimi i pavlefshem', 400);
  await treatmentRepo.create({ ...data, name: String(data.name).trim(), price, appointment_id: appointmentId });
  await invoiceService.syncAmount(appointmentId);
  return bundle(appointmentId);
};

exports.remove = async (appointmentId, treatmentId, user) => {
  await appointmentService.get(appointmentId, user);
  await treatmentRepo.remove(treatmentId, appointmentId);
  await invoiceService.syncAmount(appointmentId);
  return bundle(appointmentId);
};
const repo = require('../repositories/prescriptionRepository');
const patientRepo = require('../repositories/patientRepository');
const AppError = require('../utils/AppError');

exports.list = async (user) => {
  if (user.role === 'patient') {
    const p = await patientRepo.findByUserId(user.id);
    return p ? repo.findAll({ patientId: p.id }) : [];
  }
  if (user.role === 'dentist') return repo.findAll({ dentistId: user.id });
  return repo.findAll();
};

exports.create = async (input, user) => {
  if (user.role !== 'dentist') throw new AppError('Vetem dentisti mund te shkruaje recete', 403);

  const medication = String(input.medication || '').trim();
  if (!input.patient_id || !medication) throw new AppError('Pacienti dhe medikamenti jane te detyrueshem', 400);
  if (medication.length > 160) throw new AppError('Emri i medikamentit eshte shume i gjate', 400);

  if (!(await patientRepo.findById(input.patient_id))) throw new AppError('Pacienti nuk ekziston', 404);
  if (!(await repo.dentistHasPatient(user.id, input.patient_id))) {
    throw new AppError('Mund t\'i shkruash recete vetem pacienteve qe kane termin te ti', 403);
  }

  const id = await repo.create({
    patient_id: input.patient_id,
    dentist_id: user.id,
    medication,
    dosage: input.dosage ? String(input.dosage).slice(0, 120) : null,
    instructions: input.instructions || null,
  });
  return repo.findById(id);
};

exports.remove = async (id, user) => {
  const r = await repo.findById(id);
  if (!r) throw new AppError('Receta nuk u gjet', 404);
  if (user.role === 'dentist' && r.dentist_id !== user.id) throw new AppError('Receta nuk u gjet', 404);
  if (!['admin', 'dentist'].includes(user.role)) throw new AppError('Nuk keni leje per kete veprim', 403);
  await repo.remove(id);
};
exports.myPatients = async (user) => {
  if (user.role !== 'dentist') throw new AppError('Vetem dentisti ka kete liste', 403);
  return repo.findPatientsOfDentist(user.id);
};
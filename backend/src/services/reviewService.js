const patientRepo = require('../repositories/patientRepository');
const repo = require('../repositories/reviewRepository');
const AppError = require('../utils/AppError');
const toFlag = require('../utils/toFlag');

const clean = (d) => {
  const rating = Number(d.rating);
  if (!d.patient_id || !d.dentist_id) throw new AppError('Pacienti dhe dentisti jane te detyrueshem', 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new AppError('Vleresimi duhet te jete 1 deri ne 5', 400);
  return { ...d, rating, is_public: toFlag(d.is_public) };
};

exports.listPublic = () => repo.findPublic();
exports.listAll = () => repo.findAll();

exports.get = async (id) => {
  const r = await repo.findById(id);
  if (!r) throw new AppError('Vleresimi nuk u gjet', 404);
  return r;
};

exports.create = async (data) => repo.findById(await repo.create(clean(data)));

exports.update = async (id, data) => {
  await exports.get(id);
  await repo.update(id, clean(data));
  return repo.findById(id);
};

exports.remove = async (id) => {
  await exports.get(id);
  await repo.remove(id);
};
exports.listMine = async (user) => {
  const p = await patientRepo.findByUserId(user.id);
  return p ? repo.findByPatient(p.id) : [];
};

exports.saveMine = async (input, user) => {
  const p = await patientRepo.findByUserId(user.id);
  if (!p) throw new AppError('Profili i pacientit nuk u gjet', 404);
  const rating = Number(input.rating);
  if (!input.dentist_id) throw new AppError('Dentisti eshte i detyrueshem', 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new AppError('Vleresimi duhet te jete 1 deri ne 5', 400);
  if (!(await repo.hasCompleted(p.id, input.dentist_id))) {
    throw new AppError('Mund te vleresosh vetem dentistin tek i cili ke pasur vizite te perfunduar', 403);
  }
  const comment = input.comment ? String(input.comment).trim().slice(0, 1000) : null;
  const existing = await repo.findByPatientAndDentist(p.id, input.dentist_id);
  if (existing) {
    await repo.update(existing.id, { ...existing, rating, comment });
    return repo.findById(existing.id);
  }
  const id = await repo.create({ patient_id: p.id, dentist_id: input.dentist_id, rating, comment, is_public: 1 });
  return repo.findById(id);
};
exports.removeMine = async (id, user) => {
  const p = await patientRepo.findByUserId(user.id);
  if (!p) throw new AppError('Profili i pacientit nuk u gjet', 404);
  const r = await repo.findOwned(id, p.id);
  if (!r) throw new AppError('Vleresimi nuk u gjet', 404);
  await repo.remove(id);
};
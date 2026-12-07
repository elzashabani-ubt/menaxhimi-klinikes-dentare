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

const repo = require('../repositories/faqRepository');
const AppError = require('../utils/AppError');
const toFlag = require('../utils/toFlag');

const clean = (d) => {
  if (!d.question || !String(d.question).trim() || !d.answer || !String(d.answer).trim()) {
    throw new AppError('Pyetja dhe pergjigja jane te detyrueshme', 400);
  }
  const sort = Number(d.sort_order ?? 0);
  if (!Number.isInteger(sort)) throw new AppError('Renditja duhet te jete numer i plote', 400);
  return { ...d, question: String(d.question).trim(), answer: String(d.answer).trim(), sort_order: sort, is_active: toFlag(d.is_active ?? 1) };
};

exports.listPublic = () => repo.findAll({ onlyActive: true });
exports.listAll = () => repo.findAll();

exports.get = async (id) => {
  const f = await repo.findById(id);
  if (!f) throw new AppError('Pyetja nuk u gjet', 404);
  return f;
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
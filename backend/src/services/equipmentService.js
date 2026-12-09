const repo = require('../repositories/equipmentRepository');
const AppError = require('../utils/AppError');
const toFlag = require('../utils/toFlag');

const clean = (d) => {
  if (!d.title || !String(d.title).trim()) throw new AppError('Titulli eshte i detyrueshem', 400);
  const sort = Number(d.sort_order ?? 0);
  if (!Number.isInteger(sort)) throw new AppError('Renditja duhet te jete numer i plote', 400);
  return { ...d, title: String(d.title).trim(), sort_order: sort, is_active: toFlag(d.is_active ?? 1) };
};

exports.listPublic = () => repo.findAll({ onlyActive: true });
exports.listAll = () => repo.findAll();

exports.get = async (id) => {
  const e = await repo.findById(id);
  if (!e) throw new AppError('Pajisja nuk u gjet', 404);
  return e;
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
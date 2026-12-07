const repo = require('../repositories/serviceRepository');
const AppError = require('../utils/AppError');
const toFlag = require('../utils/toFlag');

const clean = (d) => {
  const price = Number(d.price);
  const duration = Number(d.duration_min);
  if (!d.name || !String(d.name).trim()) throw new AppError('Emri i sherbimit eshte i detyrueshem', 400);
  if (!Number.isFinite(price) || price < 0) throw new AppError('Cmimi i pavlefshem', 400);
  if (!Number.isInteger(duration) || duration <= 0) throw new AppError('Kohezgjatja duhet te jete numer i plote pozitiv', 400);
  return { ...d, name: String(d.name).trim(), price, duration_min: duration, is_active: toFlag(d.is_active) };
};

exports.listPublic = () => repo.findAll({ onlyActive: true });
exports.listAll = () => repo.findAll();

exports.get = async (id) => {
  const s = await repo.findById(id);
  if (!s) throw new AppError('Sherbimi nuk u gjet', 404);
  return s;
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

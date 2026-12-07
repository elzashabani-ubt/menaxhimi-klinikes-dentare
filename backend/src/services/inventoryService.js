const repo = require('../repositories/inventoryRepository');
const AppError = require('../utils/AppError');

const clean = (d) => {
  const quantity = Number(d.quantity);
  const reorder = Number(d.reorder_level);
  const price = Number(d.unit_price);
  if (!d.name || !String(d.name).trim()) throw new AppError('Emri eshte i detyrueshem', 400);
  if (![quantity, reorder, price].every((n) => Number.isFinite(n) && n >= 0)) {
    throw new AppError('Sasia, niveli i porosise dhe cmimi duhet te jene numra jonegative', 400);
  }
  return { ...d, name: String(d.name).trim(), quantity, reorder_level: reorder, unit_price: price };
};

exports.list = () => repo.findAll();

exports.get = async (id) => {
  const i = await repo.findById(id);
  if (!i) throw new AppError('Artikulli nuk u gjet', 404);
  return i;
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

const patientRepo = require('../repositories/patientRepository');
const AppError = require('../utils/AppError');

const validate = (p) => {
  if (!p.first_name || !p.last_name) throw new AppError('Emri dhe mbiemri jane te detyrueshem', 400);
  if (p.email && !/^\S+@\S+\.\S+$/.test(p.email)) throw new AppError('Email i pavlefshem', 400);
};

exports.list = (search) => patientRepo.findAll(search);

exports.get = async (id) => {
  const p = await patientRepo.findById(id);
  if (!p) throw new AppError('Pacienti nuk u gjet', 404);
  return p;
};

exports.create = async (data) => {
  validate(data);
  const id = await patientRepo.create(data);
  return patientRepo.findById(id);
};

exports.update = async (id, data) => {
  await exports.get(id);
  validate(data);
  await patientRepo.update(id, data);
  return patientRepo.findById(id);
};

exports.remove = async (id) => {
  await exports.get(id);
  await patientRepo.remove(id);
};

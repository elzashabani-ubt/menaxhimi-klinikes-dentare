const bcrypt = require('bcryptjs');
const userRepo = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const toFlag = require('../utils/toFlag');

const ROLES = ['admin', 'dentist', 'receptionist', 'patient'];

const validate = ({ full_name, email, role }) => {
  if (!full_name || !email) throw new AppError('Emri dhe email-i jane te detyrueshem', 400);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Email i pavlefshem', 400);
  if (!ROLES.includes(role)) throw new AppError('Roli i pavlefshem', 400);
};

exports.list = () => userRepo.findAll();

exports.create = async (data) => {
  validate(data);
  if (data.role === 'patient') throw new AppError('Pacientet regjistrohen nga faqja publike', 400);
  if (!data.password || data.password.length < 8) {
    throw new AppError('Fjalekalimi duhet te kete se paku 8 karaktere', 400);
  }
  if (await userRepo.findByEmail(data.email)) throw new AppError('Ky email ekziston tashme', 409);
  const password_hash = await bcrypt.hash(data.password, 10);
  const id = await userRepo.create({ ...data, password_hash, is_active: toFlag(data.is_active ?? 1) });
  return userRepo.findById(id);
};

exports.update = async (id, data, currentUserId) => {
  const existing = await userRepo.findById(id);
  if (!existing) throw new AppError('Perdoruesi nuk u gjet', 404);
  validate(data);
  const is_active = data.is_active === undefined ? existing.is_active : toFlag(data.is_active);
  if (Number(id) === currentUserId && data.role !== 'admin') {
    throw new AppError('Nuk mund ta heqesh rolin admin nga vetja', 400);
  }
  if (Number(id) === currentUserId && !is_active) {
    throw new AppError('Nuk mund ta çaktivizosh veten', 400);
  }
  if (data.email !== existing.email && (await userRepo.findByEmail(data.email))) {
    throw new AppError('Ky email ekziston tashme', 409);
  }
  let password_hash;
  if (data.password) {
    if (data.password.length < 8) throw new AppError('Fjalekalimi duhet te kete se paku 8 karaktere', 400);
    password_hash = await bcrypt.hash(data.password, 10);
  }
  await userRepo.update(id, { ...data, is_active, password_hash });
  return userRepo.findById(id);
};

exports.remove = async (id, currentUserId) => {
  if (Number(id) === currentUserId) throw new AppError('Nuk mund ta fshish veten', 400);
  if (!(await userRepo.findById(id))) throw new AppError('Perdoruesi nuk u gjet', 404);
  try {
    await userRepo.remove(id);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new AppError('Ky perdorues ka termine te lidhura. Ceaktivizoje ne vend qe ta fshish.', 409);
    }
    throw err;
  }
};
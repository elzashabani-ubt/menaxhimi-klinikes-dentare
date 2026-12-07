const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/userRepository');
const patientRepo = require('../repositories/patientRepository');
const AppError = require('../utils/AppError');

const EMAIL_RE = /^\S+@\S+\.\S+$/;

exports.login = async (email, password) => {
  if (!email || !password) throw new AppError('Email dhe fjalekalimi jane te detyrueshem', 400);
  const user = await userRepo.findByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError('Email ose fjalekalim i gabuar', 401);
  }
  if (!user.is_active) throw new AppError('Llogaria eshte e çaktivizuar', 403);
  const token = jwt.sign({ id: user.id, role: user.role, name: user.full_name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
  return { token, user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role } };
};

// Regjistrim publik: gjithmone krijon pacient (roli nuk merret nga kerkesa)
exports.signup = async ({ first_name, last_name, email, phone, password }) => {
  if (!first_name || !last_name || !email || !password) throw new AppError('Plotesoni te gjitha fushat e detyrueshme', 400);
  if (!EMAIL_RE.test(email)) throw new AppError('Email i pavlefshem', 400);
  if (password.length < 8) throw new AppError('Fjalekalimi duhet te kete se paku 8 karaktere', 400);
  if (await userRepo.findByEmail(email)) throw new AppError('Ky email ekziston tashme', 409);

  const password_hash = await bcrypt.hash(password, 10);
  const userId = await userRepo.create({
    full_name: `${first_name} ${last_name}`, email, phone, password_hash, role: 'patient',
  });
  try {
    await patientRepo.create({ first_name, last_name, phone, email, user_id: userId });
  } catch (err) {
    await userRepo.remove(userId);
    throw err;
  }
  return exports.login(email, password);
};

exports.register = async ({ full_name, email, password, role }) => {
  if (!full_name || !email || !password) throw new AppError('Plotesoni te gjitha fushat', 400);
  if (password.length < 8) throw new AppError('Fjalekalimi duhet te kete se paku 8 karaktere', 400);
  if (await userRepo.findByEmail(email)) throw new AppError('Ky email ekziston tashme', 409);
  const password_hash = await bcrypt.hash(password, 10);
  const id = await userRepo.create({ full_name, email, password_hash, role: role || 'receptionist' });
  return { id, full_name, email, role: role || 'receptionist' };
};

exports.getDentists = () => userRepo.findDentists();

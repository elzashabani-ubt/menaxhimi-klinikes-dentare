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

const publicUser = (u) => ({
  id: u.id, full_name: u.full_name, email: u.email, role: u.role, phone: u.phone,
  specialty: u.specialty, bio: u.bio, photo_url: u.photo_url,
});

exports.me = async (id) => {
  const u = await userRepo.findById(id);
  if (!u) throw new AppError('Perdoruesi nuk u gjet', 404);
  return publicUser(u);
};

exports.updateMe = async (id, data) => {
  const u = await userRepo.findById(id);
  if (!u) throw new AppError('Perdoruesi nuk u gjet', 404);
  const full_name = String(data.full_name || '').trim();
  const email = String(data.email || '').trim();
  if (!full_name || !email) throw new AppError('Emri dhe email-i jane te detyrueshem', 400);
  if (!EMAIL_RE.test(email)) throw new AppError('Email i pavlefshem', 400);
  if (email.toLowerCase() !== u.email.toLowerCase() && (await userRepo.findByEmail(email))) {
    throw new AppError('Ky email ekziston tashme', 409);
  }
  await userRepo.updateProfile(id, {
    full_name, email, phone: data.phone,
    // fushat e profilit publik ndryshohen vetem nga dentistet
    specialty: u.role === 'dentist' ? data.specialty : u.specialty,
    bio: u.role === 'dentist' ? data.bio : u.bio,
    photo_url: u.role === 'dentist' ? data.photo_url : u.photo_url,
  });
  if (u.role === 'patient') {
    const [first, ...rest] = full_name.split(/\s+/);
    await patientRepo.updateContact(id, { first_name: first, last_name: rest.join(' ') || first, phone: data.phone, email });
  }
  return exports.me(id);
};

exports.changePassword = async (id, { current_password, new_password }) => {
  const u = await userRepo.findWithHash(id);
  if (!u) throw new AppError('Perdoruesi nuk u gjet', 404);
  if (!current_password || !(await bcrypt.compare(current_password, u.password_hash))) {
    throw new AppError('Fjalekalimi aktual eshte i gabuar', 400);
  }
  if (!new_password || new_password.length < 8) throw new AppError('Fjalekalimi i ri duhet te kete se paku 8 karaktere', 400);
  await userRepo.setPassword(id, await bcrypt.hash(new_password, 10));
};
exports.forgotPassword = async (email) => {
  const user = email ? await userRepo.findByEmail(String(email).trim()) : null;
  if (user && user.is_active) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const expiresAt = `${expires.getFullYear()}-${pad(expires.getMonth() + 1)}-${pad(expires.getDate())} ${pad(expires.getHours())}:${pad(expires.getMinutes())}:${pad(expires.getSeconds())}`;
    await userRepo.createReset(user.id, await bcrypt.hash(code, 10), expiresAt);
    console.log(`\n[RIVENDOSJE FJALEKALIMI] ${user.email} -> kodi: ${code} (vlen 15 min)\n`);
  }
  return { sent: true };
};

exports.resetPassword = async ({ email, code, new_password }) => {
  if (!email || !code || !new_password) throw new AppError('Plotesoni te gjitha fushat', 400);
  if (new_password.length < 8) throw new AppError('Fjalekalimi duhet te kete se paku 8 karaktere', 400);
  const user = await userRepo.findByEmail(String(email).trim());
  const reset = user ? await userRepo.findActiveReset(user.id) : null;
  if (!reset || reset.attempts >= 5) throw new AppError('Kodi eshte i pavlefshem ose ka skaduar', 400);
  if (!(await bcrypt.compare(String(code).trim(), reset.code_hash))) {
    await userRepo.addResetAttempt(reset.id);
    throw new AppError('Kodi eshte i pavlefshem ose ka skaduar', 400);
  }
  await userRepo.setPassword(user.id, await bcrypt.hash(new_password, 10));
  await userRepo.markResetUsed(reset.id);
};
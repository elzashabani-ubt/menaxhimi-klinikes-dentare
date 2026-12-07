const repo = require('../repositories/contactRepository');
const AppError = require('../utils/AppError');

exports.send = async ({ name, email, subject, message }) => {
  if (!name || !email || !subject || !message) throw new AppError('Plotesoni te gjitha fushat', 400);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Email i pavlefshem', 400);
  if (message.length > 3000) throw new AppError('Mesazhi eshte shume i gjate', 400);
  await repo.create({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() });
};

exports.list = () => repo.findAll();

exports.remove = async (id) => {
  if (!(await repo.findById(id))) throw new AppError('Mesazhi nuk u gjet', 404);
  await repo.remove(id);
};

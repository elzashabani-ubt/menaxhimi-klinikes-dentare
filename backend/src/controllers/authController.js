const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

exports.login = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.login(req.body.email, req.body.password) });
});

exports.signup = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await authService.signup(req.body) });
});

exports.register = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await authService.register(req.body) });
});

exports.dentists = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.getDentists() });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.me(req.user.id) });
});

exports.updateMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.updateMe(req.user.id, req.body) });
});

exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  res.json({ success: true, data: null });
});
exports.forgotPassword = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.forgotPassword(req.body.email) });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.json({ success: true, data: null });
});
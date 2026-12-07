const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await userService.list() });
});
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await userService.create(req.body) });
});
exports.update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await userService.update(req.params.id, req.body, req.user.id) });
});
exports.remove = asyncHandler(async (req, res) => {
  await userService.remove(req.params.id, req.user.id);
  res.status(204).end();
});

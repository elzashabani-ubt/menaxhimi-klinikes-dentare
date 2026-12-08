const patientService = require('../services/patientService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await patientService.list(req.query.search) });
});
exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await patientService.get(req.params.id) });
});
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await patientService.create(req.body) });
});
exports.update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await patientService.update(req.params.id, req.body) });
});
exports.remove = asyncHandler(async (req, res) => {
  await patientService.remove(req.params.id);
  res.status(204).end();
});

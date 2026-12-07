const service = require('../services/appointmentService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const { date, status, search } = req.query;
  res.json({ success: true, data: await service.list(req.user, { date, status, search }) });
});
exports.get = asyncHandler(async (req, res) => res.json({ success: true, data: await service.get(req.params.id, req.user) }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.create(req.body, req.user) }));
exports.update = asyncHandler(async (req, res) => res.json({ success: true, data: await service.update(req.params.id, req.body, req.user) }));
exports.changeStatus = asyncHandler(async (req, res) => res.json({ success: true, data: await service.changeStatus(req.params.id, req.body.status, req.user) }));
exports.cancel = asyncHandler(async (req, res) => res.json({ success: true, data: await service.cancel(req.params.id, req.user) }));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id, req.user); res.status(204).end(); });

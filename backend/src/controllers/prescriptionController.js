const service = require('../services/prescriptionService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => res.json({ success: true, data: await service.list(req.user) }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.create(req.body, req.user) }));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id, req.user); res.status(204).end(); });
exports.myPatients = asyncHandler(async (req, res) => res.json({ success: true, data: await service.myPatients(req.user) }));
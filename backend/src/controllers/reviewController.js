const service = require('../services/reviewService');
const asyncHandler = require('../utils/asyncHandler');

exports.listPublic = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listPublic() }));
exports.listAll = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAll() }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.create(req.body) }));
exports.update = asyncHandler(async (req, res) => res.json({ success: true, data: await service.update(req.params.id, req.body) }));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id); res.status(204).end(); });
exports.mine = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listMine(req.user) }));
exports.saveMine = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.saveMine(req.body, req.user) }));
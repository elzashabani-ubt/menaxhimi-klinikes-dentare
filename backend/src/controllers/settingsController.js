const service = require('../services/settingsService');
const asyncHandler = require('../utils/asyncHandler');

exports.get = asyncHandler(async (req, res) => res.json({ success: true, data: await service.get() }));
exports.update = asyncHandler(async (req, res) => res.json({ success: true, data: await service.update(req.body) }));
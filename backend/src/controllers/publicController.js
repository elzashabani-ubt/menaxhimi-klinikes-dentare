const service = require('../services/publicService');
const asyncHandler = require('../utils/asyncHandler');

exports.stats = asyncHandler(async (req, res) => res.json({ success: true, data: await service.stats() }));
exports.team = asyncHandler(async (req, res) => res.json({ success: true, data: await service.team() }));
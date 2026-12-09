const service = require('../services/reportService');
const asyncHandler = require('../utils/asyncHandler');

exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await service.build(req.query) });
});
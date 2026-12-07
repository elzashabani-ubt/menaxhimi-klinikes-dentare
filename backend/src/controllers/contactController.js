const service = require('../services/contactService');
const asyncHandler = require('../utils/asyncHandler');

exports.send = asyncHandler(async (req, res) => {
  await service.send(req.body);
  res.status(201).json({ success: true, data: { sent: true } });
});
exports.list = asyncHandler(async (req, res) => res.json({ success: true, data: await service.list() }));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id); res.status(204).end(); });

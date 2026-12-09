const service = require('../services/invoiceService');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  res.json({ success: true, data: await service.list(req.user, { status, search }) });
});
exports.get = asyncHandler(async (req, res) => res.json({ success: true, data: await service.get(req.params.id, req.user) }));
exports.create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.create(req.body) }));
exports.pay = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.addPayment(req.params.id, req.body, req.user) }));
exports.remove = asyncHandler(async (req, res) => { await service.remove(req.params.id); res.status(204).end(); });
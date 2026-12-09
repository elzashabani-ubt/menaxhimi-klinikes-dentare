const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');

exports.stats = asyncHandler(async (req, res) => {
  const data = await dashboardService.getStats();
  if (req.user?.role !== 'admin') {
    data.revenue = [];
    data.money = { treatments: data.money.treatments };
  }
  res.json({ success: true, data });
});

const service = require('./dashboard.service');
const { asyncHandler } = require('../../middleware/error');
const { success } = require('../../utils/response');

exports.getSummary = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const data = await service.getSummary(req.user.id, month, year);
  success(res, data);
});

exports.getCharts = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const [byCategory, trend, recent] = await Promise.all([
    service.getSpendingByCategory(req.user.id, month, year),
    service.getMonthlyTrend(req.user.id, 6),
    service.getRecentTransactions(req.user.id, 5),
  ]);
  success(res, { byCategory, trend, recentTransactions: recent });
});

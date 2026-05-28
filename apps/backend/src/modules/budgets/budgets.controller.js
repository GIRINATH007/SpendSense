const service = require('./budgets.service');
const { asyncHandler } = require('../../middleware/error');
const { success, created } = require('../../utils/response');

exports.getAll = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const budgets = await service.getBudgetWithSpending(
    req.user.id,
    parseInt(month) || new Date().getMonth() + 1,
    parseInt(year) || new Date().getFullYear()
  );
  success(res, budgets);
});

exports.create = asyncHandler(async (req, res) => {
  const budget = await service.create(req.user.id, req.body);
  created(res, budget, 'Budget created');
});

exports.update = asyncHandler(async (req, res) => {
  const budget = await service.update(req.user.id, req.params.id, req.body);
  success(res, budget, 'Budget updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user.id, req.params.id);
  success(res, null, 'Budget deleted');
});

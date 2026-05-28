const service = require('./categories.service');
const { asyncHandler } = require('../../middleware/error');
const { success, created } = require('../../utils/response');

exports.getAll = asyncHandler(async (req, res) => {
  const cats = await service.getAll(req.user.id);
  success(res, cats);
});

exports.create = asyncHandler(async (req, res) => {
  const cat = await service.create(req.user.id, req.body);
  created(res, cat, 'Category created');
});

exports.update = asyncHandler(async (req, res) => {
  const cat = await service.update(req.user.id, req.params.id, req.body);
  success(res, cat, 'Category updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await service.remove(req.user.id, req.params.id);
  success(res, null, 'Category deleted');
});

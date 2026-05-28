const service = require('./notifications.service');
const { asyncHandler } = require('../../middleware/error');
const { success } = require('../../utils/response');

exports.getAll = asyncHandler(async (req, res) => {
  const notifications = await service.getAll(req.user.id);
  success(res, notifications);
});

exports.markRead = asyncHandler(async (req, res) => {
  await service.markRead(req.user.id, req.params.id);
  success(res, null, 'Notification marked as read');
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await service.markAllRead(req.user.id);
  success(res, null, 'All notifications marked as read');
});

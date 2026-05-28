const service = require('./transactions.service');
const { asyncHandler } = require('../../middleware/error');
const { success, created, paginated } = require('../../utils/response');
const path = require('path');
const { env } = require('../../config/env');

exports.getAll = asyncHandler(async (req, res) => {
  const { data, meta } = await service.getTransactions(req.user.id, req.query);
  paginated(res, data, meta);
});

exports.create = asyncHandler(async (req, res) => {
  const tx = await service.createTransaction(req.user.id, req.body);
  created(res, tx, 'Transaction created');
});

exports.update = asyncHandler(async (req, res) => {
  const tx = await service.updateTransaction(req.user.id, req.params.id, req.body);
  success(res, tx, 'Transaction updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await service.deleteTransaction(req.user.id, req.params.id);
  success(res, null, 'Transaction deleted');
});

exports.uploadReceipt = asyncHandler(async (req, res) => {
  if (!req.file) throw new Error('No file uploaded');
  const fileUrl = `/uploads/receipts/${req.file.filename}`;
  const tx = await service.uploadReceipt(req.user.id, req.params.id, fileUrl);
  success(res, { receiptUrl: tx.receiptUrl }, 'Receipt uploaded');
});

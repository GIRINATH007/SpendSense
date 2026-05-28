const service = require('./reports.service');
const { asyncHandler } = require('../../middleware/error');

exports.downloadCSV = asyncHandler(async (req, res) => {
  const filePath = await service.generateCSV(req.user.id, req.query);
  res.download(filePath, 'fintrack-report.csv', () => {
    const fs = require('fs');
    fs.unlink(filePath, () => {});
  });
});

exports.downloadPDF = asyncHandler(async (req, res) => {
  const filePath = await service.generatePDF(req.user.id, req.query);
  res.download(filePath, 'fintrack-report.pdf', () => {
    const fs = require('fs');
    fs.unlink(filePath, () => {});
  });
});

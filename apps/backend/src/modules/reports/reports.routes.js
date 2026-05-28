const express = require('express');
const router = express.Router();
const controller = require('./reports.controller');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);
router.get('/csv', controller.downloadCSV);
router.get('/pdf', controller.downloadPDF);

module.exports = router;

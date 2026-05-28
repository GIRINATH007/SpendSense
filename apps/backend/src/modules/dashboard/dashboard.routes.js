const express = require('express');
const router = express.Router();
const controller = require('./dashboard.controller');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);
router.get('/summary', controller.getSummary);
router.get('/charts', controller.getCharts);

module.exports = router;

const express = require('express');
const router = express.Router();
const controller = require('./categories.controller');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);
router.get('/', controller.getAll);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;

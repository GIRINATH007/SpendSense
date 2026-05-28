const express = require('express');
const router = express.Router();
const controller = require('./transactions.controller');
const { authenticate } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { uploadReceipt } = require('../../middleware/upload');
const { createTransactionSchema, updateTransactionSchema } = require('./transactions.schema');

router.use(authenticate);
router.get('/', controller.getAll);
router.post('/', validate(createTransactionSchema), controller.create);
router.put('/:id', validate(updateTransactionSchema), controller.update);
router.delete('/:id', controller.remove);
router.post('/:id/receipt', uploadReceipt, controller.uploadReceipt);

module.exports = router;

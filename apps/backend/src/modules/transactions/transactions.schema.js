const { z } = require('zod');

const createTransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive('Amount must be positive'),
  categoryId: z.string().uuid().optional(),
  note: z.string().max(500).optional(),
  date: z.string().datetime(),
  isRecurring: z.boolean().default(false),
  recurringInterval: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
  tags: z.array(z.string().uuid()).default([]),
});

const updateTransactionSchema = createTransactionSchema.partial();

module.exports = { createTransactionSchema, updateTransactionSchema };

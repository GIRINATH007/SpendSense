const { AppError } = require('./error');

const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    return next(new AppError(errors.join(', '), 400));
  }
  req.body = result.data;
  next();
};

module.exports = { validate };

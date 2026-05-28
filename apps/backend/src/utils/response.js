const success = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const created = (res, data, message = 'Created') => success(res, data, message, 201);

const paginated = (res, data, meta, message = 'Success') =>
  res.status(200).json({ success: true, message, data, meta });

module.exports = { success, created, paginated };

const { verifyAccessToken } = require('../utils/jwt');
const { AppError } = require('./error');
const { prisma } = require('../config/database');

const authenticate = async (req, _res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) throw new AppError('No token provided', 401);
    const token = auth.split(' ')[1];
    const { userId } = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });
    if (!user) throw new AppError('User not found', 401);
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError')
      next(new AppError('Invalid or expired token', 401));
    else next(err);
  }
};

module.exports = { authenticate };

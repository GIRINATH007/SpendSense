const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { prisma } = require('../../config/database');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../../utils/email');
const { AppError } = require('../../middleware/error');

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

const signup = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('Email already in use', 409);

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashed },
    select: { id: true, name: true, email: true, currency: true, createdAt: true },
  });

  // Seed default categories for new user
  await seedDefaultCategories(user.id);

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);
  await storeRefreshToken(user.id, refreshToken);

  try { await sendWelcomeEmail(email, name); } catch (_) {}

  return { user, accessToken, refreshToken };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError('Invalid email or password', 401);

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);
  await storeRefreshToken(user.id, refreshToken);

  const { password: _, ...safeUser } = user;
  return { user: safeUser, accessToken, refreshToken };
};

const logout = async (refreshToken) => {
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
  }
};

const refresh = async (refreshToken) => {
  if (!refreshToken) throw new AppError('No refresh token provided', 401);

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || new Date() > stored.expiresAt) {
    // Potential reuse attack — delete all tokens for this user
    if (payload?.userId) await prisma.refreshToken.deleteMany({ where: { userId: payload.userId } });
    throw new AppError('Refresh token expired or reused', 401);
  }

  // Rotate: delete old, issue new
  await prisma.refreshToken.delete({ where: { token: refreshToken } });
  const newAccess = generateAccessToken(stored.userId);
  const newRefresh = generateRefreshToken(stored.userId);
  await storeRefreshToken(stored.userId, newRefresh);

  return { accessToken: newAccess, refreshToken: newRefresh };
};

const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return; // Silent — don't reveal if email exists

  const token = uuidv4();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
  await prisma.passwordReset.create({ data: { token, userId: user.id, expiresAt } });

  await sendPasswordResetEmail(email, user.name, token);
};

const resetPassword = async (token, newPassword) => {
  const record = await prisma.passwordReset.findUnique({ where: { token } });
  if (!record || record.used || new Date() > record.expiresAt)
    throw new AppError('Invalid or expired reset token', 400);

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: record.userId }, data: { password: hashed } });
  await prisma.passwordReset.update({ where: { token }, data: { used: true } });

  // Invalidate all sessions
  await prisma.refreshToken.deleteMany({ where: { userId: record.userId } });
};

const getProfile = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, avatar: true, currency: true, timezone: true, createdAt: true },
  });
};

const updateProfile = async (userId, data) => {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, email: true, avatar: true, currency: true, timezone: true },
  });
};

// Helpers
const storeRefreshToken = (userId, token) => {
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
  return prisma.refreshToken.create({ data: { token, userId, expiresAt } });
};

const seedDefaultCategories = async (userId) => {
  const defaults = [
    { name: 'Food & Dining', icon: 'utensils', color: '#FF6B6B', type: 'EXPENSE' },
    { name: 'Transport', icon: 'car', color: '#4ECDC4', type: 'EXPENSE' },
    { name: 'Shopping', icon: 'shopping-bag', color: '#45B7D1', type: 'EXPENSE' },
    { name: 'Entertainment', icon: 'film', color: '#96CEB4', type: 'EXPENSE' },
    { name: 'Health', icon: 'heart', color: '#FF8B94', type: 'EXPENSE' },
    { name: 'Bills & Utilities', icon: 'zap', color: '#FFEAA7', type: 'EXPENSE' },
    { name: 'Education', icon: 'book', color: '#DDA0DD', type: 'EXPENSE' },
    { name: 'Salary', icon: 'briefcase', color: '#00D4AA', type: 'INCOME' },
    { name: 'Freelance', icon: 'laptop', color: '#6C63FF', type: 'INCOME' },
    { name: 'Investment', icon: 'trending-up', color: '#FFB703', type: 'INCOME' },
  ];
  await prisma.category.createMany({
    data: defaults.map((c) => ({ ...c, userId, isDefault: true })),
    skipDuplicates: true,
  });
};

module.exports = { signup, login, logout, refresh, forgotPassword, resetPassword, getProfile, updateProfile };

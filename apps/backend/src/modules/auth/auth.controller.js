const authService = require('./auth.service');
const { asyncHandler } = require('../../middleware/error');
const { success, created } = require('../../utils/response');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

exports.signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);
  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
  created(res, { user: result.user, accessToken: result.accessToken }, 'Account created successfully');
});

exports.login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
  success(res, { user: result.user, accessToken: result.accessToken }, 'Login successful');
});

exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  await authService.logout(token);
  res.clearCookie('refreshToken');
  success(res, null, 'Logged out successfully');
});

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.refresh(token);
  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
  success(res, { accessToken: result.accessToken }, 'Token refreshed');
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  success(res, null, 'If that email exists, a reset link has been sent');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  success(res, null, 'Password reset successfully');
});

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  success(res, user);
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, currency, timezone } = req.body;
  const user = await authService.updateProfile(req.user.id, { name, currency, timezone });
  success(res, user, 'Profile updated');
});

/**
 * HTTP adapters: map req/res to service calls only — no business rules.
 */
const userService = require('../services/user.service');
const { asyncWrapper } = require('../middleware/asyncWrapper.middleware');

const register = asyncWrapper(async (req, res) => {
  const user = await userService.register(req.body);
  res.status(201).json({ success: true, data: user });
});

const login = asyncWrapper(async (req, res) => {
  const result = await userService.login(req.body.email, req.body.password);
  res.json({ success: true, data: result });
});

const getProfile = asyncWrapper(async (req, res) => {
  const user = await userService.getProfile(req.user.userId);
  res.json({ success: true, data: user });
});

const updateProfile = asyncWrapper(async (req, res) => {
  const user = await userService.updateProfile(req.user.userId, req.body);
  res.json({ success: true, data: user });
});

const forgotPassword = asyncWrapper(async (req, res) => {
  await userService.forgotPassword(req.body.email);
  res.json({
    success: true,
    message: 'If an account exists for that email, check your inbox for reset instructions.',
  });
});

const resetPassword = asyncWrapper(async (req, res) => {
  const { token, newPassword } = req.body;
  const result = await userService.resetPassword(token, newPassword);
  res.json({ success: true, data: result });
});

const getUserById = asyncWrapper(async (req, res) => {
  const user = await userService.getUserByIdForAdmin(req.params.id);
  res.json({ success: true, data: user });
});

const listUsers = asyncWrapper(async (req, res) => {
  const users = await userService.listUsersForAdmin();
  res.json({ success: true, data: users });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  getUserById,
  listUsers,
};

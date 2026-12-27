const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.registerUser({ name, email, password });
  return sendResponse(res, 201, {
    message: 'Account registered successfully.',
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });
  return sendResponse(res, 200, {
    message: 'Logged in successfully.',
    data: result,
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getUserProfile(req.user._id);
  return sendResponse(res, 200, {
    message: 'Profile retrieved successfully.',
    data: { user },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, bio, currentPassword, newPassword } = req.body;
  const user = await authService.updateUserProfile(req.user._id, {
    name,
    email,
    bio,
    currentPassword,
    newPassword,
  });
  return sendResponse(res, 200, {
    message: newPassword
      ? 'Profile and password updated successfully.'
      : 'Profile updated successfully.',
    data: { user },
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};

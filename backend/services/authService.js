const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const generateToken = require('../utils/generateToken');

async function registerUser({ name, email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.', {
      email: 'An account with this email already exists.',
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  const token = generateToken(user._id);
  return { user, token };
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const safeUser = user.toJSON();
  const token = generateToken(user._id);
  return { user: safeUser, token };
}

async function getUserProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user;
}

async function updateUserProfile(userId, { name, email, bio, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (email !== undefined) {
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail !== user.email) {
      const emailTaken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: userId },
      });
      if (emailTaken) {
        throw new ApiError(409, 'This email address is already in use.', {
          email: 'This email address is already in use.',
        });
      }
      user.email = normalizedEmail;
    }
  }

  if (name !== undefined) {
    user.name = name.trim();
  }

  if (bio !== undefined) {
    user.bio = bio.trim();
  }

  if (newPassword !== undefined && newPassword !== '') {
    const validCurrent = await user.comparePassword(currentPassword);
    if (!validCurrent) {
      throw new ApiError(400, 'Current password is incorrect.', {
        currentPassword: 'Current password is incorrect.',
      });
    }
    user.password = newPassword;
  }

  await user.save();
  return user.toJSON();
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
};

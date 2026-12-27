const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { LIMITS } = require('../utils/validators');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [LIMITS.NAME_MIN, `Name must be at least ${LIMITS.NAME_MIN} characters`],
      maxlength: [LIMITS.NAME_MAX, `Name cannot exceed ${LIMITS.NAME_MAX} characters`],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [LIMITS.PASSWORD_MIN, `Password must be at least ${LIMITS.PASSWORD_MIN} characters`],
      select: false,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [LIMITS.BIO_MAX, `Bio cannot exceed ${LIMITS.BIO_MAX} characters`],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;

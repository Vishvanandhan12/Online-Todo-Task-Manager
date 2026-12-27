const mongoose = require('mongoose');

const TASK_CATEGORIES = ['Personal', 'Work', 'Education', 'Projects', 'Other'];
const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

const LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 60,
  BIO_MAX: 250,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 100,
  TITLE_MIN: 1,
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 1000,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,100}$/;

/**
 * Recursively strip keys starting with '$' or containing '.' to prevent NoSQL injection.
 */
function sanitizeObject(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }
  if (typeof value === 'string') {
    return value.trim();
  }
  return value;
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) && new mongoose.Types.ObjectId(id).toString() === String(id);
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isStrongPassword(password) {
  return typeof password === 'string' && PASSWORD_STRENGTH_REGEX.test(password);
}

function parseValidDate(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  return date;
}

module.exports = {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  LIMITS,
  sanitizeObject,
  isValidObjectId,
  isValidEmail,
  isStrongPassword,
  parseValidDate,
};

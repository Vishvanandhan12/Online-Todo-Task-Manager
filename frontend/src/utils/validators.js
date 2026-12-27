import { TASK_CATEGORIES, TASK_LIMITS, TASK_PRIORITIES, TASK_STATUSES } from './constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,100}$/;

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name || name.trim().length < TASK_LIMITS.NAME_MIN) {
    errors.name = `Name must be at least ${TASK_LIMITS.NAME_MIN} characters.`;
  } else if (name.trim().length > TASK_LIMITS.NAME_MAX) {
    errors.name = `Name cannot exceed ${TASK_LIMITS.NAME_MAX} characters.`;
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || !PASSWORD_STRENGTH_REGEX.test(password)) {
    errors.password =
      'Password must be 8+ characters with uppercase, lowercase, and a number.';
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateTaskForm({ title, description, category, priority, status, dueDate }) {
  const errors = {};
  if (!title || !title.trim()) {
    errors.title = 'Task title is required.';
  } else if (title.trim().length > TASK_LIMITS.TITLE_MAX) {
    errors.title = `Title cannot exceed ${TASK_LIMITS.TITLE_MAX} characters.`;
  }

  if (description && description.trim().length > TASK_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Description cannot exceed ${TASK_LIMITS.DESCRIPTION_MAX} characters.`;
  }

  if (category && !TASK_CATEGORIES.includes(category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (priority && !TASK_PRIORITIES.includes(priority)) {
    errors.priority = 'Please choose a valid priority.';
  }

  if (status && !TASK_STATUSES.includes(status)) {
    errors.status = 'Please choose a valid status.';
  }

  if (dueDate) {
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Please provide a valid due date.';
    }
  }

  return errors;
}

export function validateProfileForm({ name, email, bio, currentPassword, newPassword, confirmNewPassword }) {
  const errors = {};
  if (!name || name.trim().length < TASK_LIMITS.NAME_MIN) {
    errors.name = `Name must be at least ${TASK_LIMITS.NAME_MIN} characters.`;
  } else if (name.trim().length > TASK_LIMITS.NAME_MAX) {
    errors.name = `Name cannot exceed ${TASK_LIMITS.NAME_MAX} characters.`;
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (bio && bio.trim().length > TASK_LIMITS.BIO_MAX) {
    errors.bio = `Bio cannot exceed ${TASK_LIMITS.BIO_MAX} characters.`;
  }

  if (newPassword) {
    if (!currentPassword) {
      errors.currentPassword = 'Enter your current password to change it.';
    }
    if (!PASSWORD_STRENGTH_REGEX.test(newPassword)) {
      errors.newPassword =
        'New password must be 8+ characters with uppercase, lowercase, and a number.';
    }
    if (newPassword !== confirmNewPassword) {
      errors.confirmNewPassword = 'New passwords do not match.';
    }
  }

  return errors;
}

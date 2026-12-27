const ApiError = require('../utils/ApiError');
const {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  LIMITS,
  sanitizeObject,
  isValidObjectId,
  isValidEmail,
  isStrongPassword,
  parseValidDate,
} = require('../utils/validators');

/**
 * Sanitize request body and query parameters against MongoDB operator injection.
 */
function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  next();
}

function validateObjectIdParam(paramName = 'id') {
  return (req, _res, next) => {
    const id = req.params[paramName];
    if (!isValidObjectId(id)) {
      return next(new ApiError(400, `Invalid ${paramName} format.`));
    }
    next();
  };
}

function validateRegister(req, _res, next) {
  const { name, email, password } = req.body || {};
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < LIMITS.NAME_MIN) {
    errors.name = `Name must be at least ${LIMITS.NAME_MIN} characters.`;
  } else if (name.trim().length > LIMITS.NAME_MAX) {
    errors.name = `Name cannot exceed ${LIMITS.NAME_MAX} characters.`;
  }

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || !isStrongPassword(password)) {
    errors.password =
      'Password must be 8-100 characters and include uppercase, lowercase, and a number.';
  }

  if (Object.keys(errors).length > 0) {
    return next(new ApiError(400, Object.values(errors)[0], errors));
  }
  next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body || {};
  const errors = {};

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    return next(new ApiError(400, Object.values(errors)[0], errors));
  }
  next();
}

function validateProfileUpdate(req, _res, next) {
  const { name, email, bio, currentPassword, newPassword } = req.body || {};
  const errors = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < LIMITS.NAME_MIN) {
      errors.name = `Name must be at least ${LIMITS.NAME_MIN} characters.`;
    } else if (name.trim().length > LIMITS.NAME_MAX) {
      errors.name = `Name cannot exceed ${LIMITS.NAME_MAX} characters.`;
    }
  }

  if (email !== undefined && !isValidEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (bio !== undefined) {
    if (typeof bio !== 'string') {
      errors.bio = 'Bio must be text.';
    } else if (bio.trim().length > LIMITS.BIO_MAX) {
      errors.bio = `Bio cannot exceed ${LIMITS.BIO_MAX} characters.`;
    }
  }

  if (newPassword !== undefined && newPassword !== '') {
    if (!currentPassword || typeof currentPassword !== 'string') {
      errors.currentPassword = 'Current password is required to set a new password.';
    }
    if (!isStrongPassword(newPassword)) {
      errors.newPassword =
        'New password must be 8-100 characters and include uppercase, lowercase, and a number.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return next(new ApiError(400, Object.values(errors)[0], errors));
  }
  next();
}

function validateTaskPayload(isUpdate = false) {
  return (req, _res, next) => {
    const { title, description, category, priority, status, dueDate } = req.body || {};
    const errors = {};

    if (!isUpdate || title !== undefined) {
      if (!title || typeof title !== 'string' || title.trim().length < LIMITS.TITLE_MIN) {
        errors.title = 'Task title is required.';
      } else if (title.trim().length > LIMITS.TITLE_MAX) {
        errors.title = `Task title cannot exceed ${LIMITS.TITLE_MAX} characters.`;
      }
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        errors.description = 'Task description must be text.';
      } else if (description.trim().length > LIMITS.DESCRIPTION_MAX) {
        errors.description = `Description cannot exceed ${LIMITS.DESCRIPTION_MAX} characters.`;
      }
    }

    if (category !== undefined && !TASK_CATEGORIES.includes(category)) {
      errors.category = `Category must be one of: ${TASK_CATEGORIES.join(', ')}.`;
    }

    if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
      errors.priority = `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`;
    }

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${TASK_STATUSES.join(', ')}.`;
    }

    if (dueDate !== undefined) {
      const parsed = parseValidDate(dueDate);
      if (parsed === undefined) {
        errors.dueDate = 'Please provide a valid due date.';
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new ApiError(400, Object.values(errors)[0], errors));
    }
    next();
  };
}

function validateTaskStatus(req, _res, next) {
  const { status } = req.body || {};
  if (!status || !TASK_STATUSES.includes(status)) {
    return next(
      new ApiError(400, `Status must be one of: ${TASK_STATUSES.join(', ')}.`, {
        status: `Status must be one of: ${TASK_STATUSES.join(', ')}.`,
      })
    );
  }
  next();
}

module.exports = {
  sanitizeRequest,
  validateObjectIdParam,
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateTaskPayload,
  validateTaskStatus,
};

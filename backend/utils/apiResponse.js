/**
 * Send a standardized JSON response across all API endpoints.
 */
function sendResponse(res, statusCode, { message = 'Success', data = null, meta = null } = {}) {
  const payload = {
    success: statusCode >= 200 && statusCode < 300,
    message,
  };

  if (data !== null) {
    payload.data = data;
  }
  if (meta !== null) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

module.exports = { sendResponse };

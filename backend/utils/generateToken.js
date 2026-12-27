const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Generate a signed JWT token for the authenticated user.
 */
function generateToken(userId) {
  return jwt.sign({ id: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

module.exports = generateToken;

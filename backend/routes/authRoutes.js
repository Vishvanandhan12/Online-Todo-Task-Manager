const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, validateProfileUpdate, authController.updateProfile);

module.exports = router;

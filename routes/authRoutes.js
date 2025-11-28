const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const {
  validateBusinessSignup,
  validateBusinessLogin,
  validateResetPasswordRequest,
  validateResetPasswordConfirm
} = require('../middleware/validation');

// Public routes
router.post('/business/signup', validateBusinessSignup, authController.businessSignup);
router.post('/business/login', validateBusinessLogin, authController.businessLogin);
router.post('/password/forgot', validateResetPasswordRequest, authController.forgotPassword);
router.post('/password/reset', validateResetPasswordConfirm, authController.resetPassword);

// Protected routes
router.get('/business/profile', auth, authController.getBusinessProfile);

module.exports = router;
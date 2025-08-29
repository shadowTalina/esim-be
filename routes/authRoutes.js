const express = require('express');
const {
  register,
  login,
  adminLogin,
  verifyEmail,
  resendVerificationCode,
  refreshToken,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  changePassword,
  socialRegister,
  socialLogin,
  socialSetPassword,
} = require('../controllers/authController.js');
const { protect } = require('../middleware/authMiddleware.js');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/register-with-social', socialRegister);
router.post('/login-with-social', socialLogin);
router.post('/admin-login', adminLogin);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerificationCode);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/social-set-password', protect, socialSetPassword);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getCurrentUser);


module.exports = router; 
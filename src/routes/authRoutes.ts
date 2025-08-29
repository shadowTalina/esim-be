import express from 'express';
import {
  register,
  login,
  adminLogin,
} from '../controllers/authController';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/admin-login', adminLogin);

export default router; 
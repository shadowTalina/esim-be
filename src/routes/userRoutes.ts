import express from 'express';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/authMiddleware';
import {
  getMe,
  updateMe,
  getAllUsers,
  getUser,
  updateUser,
  // createUser,
  // deleteUser,
} from '../controllers/userController';

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/me', getMe);
router.patch('/me', updateMe);

// Admin routes
router.use(restrictTo('admin'));
router.get('/', getAllUsers);
router.get('/:id', getUser);
router.patch('/:id', updateUser);
// router.post('/', createUser);
// router.delete('/:id', deleteUser); 

export default router; 
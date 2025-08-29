import express from 'express';
import {
  getUserTopUps,
  getAllTopUps,
  updateTopUpStatus,
  getTopUpDetails,
} from '../controllers/topUpController';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/my', getUserTopUps);
router.get('/:id', getTopUpDetails);

// Admin routes
router.use(restrictTo('admin'));
router.get('/', getAllTopUps);
router.patch('/:id/status', updateTopUpStatus);

export default router; 
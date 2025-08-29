import express from 'express';
import {
  getUserPayments,
  getAllPayments,
  makePayment,
  updatePaymentStatus,
  getPaymentDetails,
} from '../controllers/paymentController';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/my', getUserPayments);
router.post('/', makePayment);
router.get('/:id', getPaymentDetails);

// Admin routes
router.use(restrictTo('admin'));
router.get('/', getAllPayments);
router.patch('/:id/status', updatePaymentStatus);

export default router; 
const express = require('express');
const {
  getUserPayments,
  getAllPayments,
  makePayment,
  updatePaymentStatus,
  getPaymentDetails,
} = require('../controllers/paymentController.js');
const { protect, restrictTo } = require('../middleware/authMiddleware.js');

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

module.exports = router; 
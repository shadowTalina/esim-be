const express = require('express');
const {
  getUserTopUps,
  getAllTopUps,
  updateTopUpStatus,
  getTopUpDetails,
} = require('../controllers/topUpController.js');
const { protect, restrictTo } = require('../middleware/authMiddleware.js');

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

module.exports = router; 
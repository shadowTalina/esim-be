const express = require('express');
const {
  getAllMarkups,
  getMarkupByServiceType,
  getMarkupById,
  createMarkup,
  updateMarkup,
  updateMarkupByServiceType,
  deleteMarkup,
} = require('../controllers/markupController.js');
// import { protect } from '../middleware/authMiddleware';
// import { restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/service/:serviceType', getMarkupByServiceType);

// Protected/admin routes
// router.use(protect);
// router.use(restrictTo('admin'));

// Admin routes
router.get('/', getAllMarkups);
router.get('/:id', getMarkupById);
router.post('/', createMarkup);
router.put('/:id', updateMarkup);
router.put('/service/:serviceType', updateMarkupByServiceType);
router.delete('/:id', deleteMarkup);

module.exports = router; 
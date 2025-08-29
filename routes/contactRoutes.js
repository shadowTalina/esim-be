const express = require('express');
const {
  createContact,
  getAllContacts,
  getUserContacts,
  getContactById,
  updateContact,
  deleteContact,
} = require('../controllers/contactController.js');
const { protect, restrictTo } = require('../middleware/authMiddleware.js');

const router = express.Router();

// Protected routes (require authentication)
router.use(protect);

// User routes
router.post('/', createContact); // Create contact form
router.get('/my-contacts', getUserContacts); // Get user's own contacts
router.get('/:id', getContactById); // Get single contact by ID

// Admin routes
router.get('/', restrictTo('admin'), getAllContacts); // Get all contacts (admin only)
router.patch('/:id', restrictTo('admin'), updateContact); // Update contact (admin only)
router.delete('/:id', restrictTo('admin'), deleteContact); // Delete contact (admin only)

module.exports = router;

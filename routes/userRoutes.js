const express = require('express');
const { protect, restrictTo } = require('../middleware/authMiddleware.js');
const {
  getMe,
  updateMe,
  getAllUsers,
  getUser,
  updateUser,
 deleteMyself
  // createUser,
  // deleteUser,
} = require('../controllers/userController.js');
const { changePassword } = require('../controllers/authController.js');

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/me', getMe);
router.patch('/me', updateMe);
router.delete('/me', deleteMyself);
router.post('/change-password', protect, changePassword);

// Admin routes
router.use(restrictTo('admin'));
router.get('/', getAllUsers);
router.get('/:id', getUser);
router.patch('/:id', updateUser);
// router.post('/', createUser);
// router.delete('/:id', deleteUser); 

module.exports = router; 
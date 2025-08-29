const express = require('express');
const {
  getAllPlans,
  createPlan,
  getPlanDetails,
  updatePlan,
  deletePlan,
} = require('../controllers/planController.js');
// import { protect } from '../middleware/authMiddleware';
// import { restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/', getAllPlans);
// router.get('/:id', getPlanDetails);

// Protected/admin routes
// router.use(protect);
// router.use(restrictTo('admin'));
router.post('/', createPlan);
// router.put('/:id', updatePlan);
// router.delete('/:id', deletePlan);

module.exports = router; 
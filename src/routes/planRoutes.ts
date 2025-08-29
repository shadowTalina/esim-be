import express from 'express';
import {
  getAllPlans,
  createPlan,
  getPlanDetails,
  updatePlan,
  deletePlan,
} from '../controllers/planController';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/', getAllPlans);
router.get('/:id', getPlanDetails);

// Protected/admin routes
router.use(protect);
router.use(restrictTo('admin'));
router.post('/', createPlan);
router.put('/:id', updatePlan);
router.delete('/:id', deletePlan);

export default router; 
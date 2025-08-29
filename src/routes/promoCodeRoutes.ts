import express from 'express';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/authMiddleware';
import { getAllPromoCodes, createPromoCode, updatePromoCode, deletePromoCode, getPromoCodeDetails, validatePromoCode } from '../controllers/promoCodeController';

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/', getAllPromoCodes);
router.get('/validate/:code', validatePromoCode);
router.get('/:id', getPromoCodeDetails);

// Admin routes
router.use(restrictTo('admin'));
router.post('/', createPromoCode);
router.patch('/:id', updatePromoCode);
router.delete('/:id', deletePromoCode);

export default router;
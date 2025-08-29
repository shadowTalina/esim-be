const express = require('express');
const { protect, restrictTo } = require('../middleware/authMiddleware.js');
const { 
  getAllPromoCodes, 
  createPromoCode, 
  updatePromoCode, 
  deletePromoCode, 
  getPromoCodeDetails, 
  validatePromoCode,
  attachProductsToPromoCode,
  removeProductsFromPromoCode,
  getPromoCodesByProduct,
  attachRoutesToPromoCode,
  removeRoutesFromPromoCode,
  getPromoCodesByRoute
} = require('../controllers/promoCodeController.js');

const router = express.Router();

// Protect all routes
router.use(protect);

// User routes
router.get('/', getAllPromoCodes);
router.get('/validate/:code', validatePromoCode);
router.get('/:id', getPromoCodeDetails);
router.get('/product/:productId', getPromoCodesByProduct);
router.get('/route/:route', getPromoCodesByRoute);

// Admin routes
router.use(restrictTo('admin'));
router.post('/', createPromoCode);
router.patch('/:id', updatePromoCode);
router.delete('/:id', deletePromoCode);
router.post('/:id/attach-products', attachProductsToPromoCode);
router.delete('/:id/remove-products', removeProductsFromPromoCode);
router.post('/:id/attach-routes', attachRoutesToPromoCode);
router.delete('/:id/remove-routes', removeRoutesFromPromoCode);

module.exports = router; 
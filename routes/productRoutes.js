const express = require('express');
const { buyProduct, getProductsHandler, checkOrderStatusHandler, queryProductListHandler } = require('../controllers/productController.js');

const router = express.Router();
router.get('/', getProductsHandler)
router.post('/', buyProduct)
router.post('/check-order', checkOrderStatusHandler)
router.get('/uquid/query-product-list', queryProductListHandler)

module.exports = router; 
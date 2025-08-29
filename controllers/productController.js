// controllers/productController.js

const {
  getProducts,
  getProductById,
  submitOrder,
  confirmOrder,
  checkOrderStatus,
  validateAmount,
} = require('../utils/uquid.js');

const buyProduct = async (req, res) => {
  const { product_id, amount } = req.body;

  try {
    const user = req.user;
    const phone = user?.phone;
    console.log(phone);

    if (!product_id || !amount) {
      res.status(400).json({ error: 'Missing required fields: product_id or amount' });
      return;
    }

    const product = await getProductById(product_id);
    if (!product) {
      res.status(404).json({ error: `Product with product_id '${product_id}' not found.` });
      return;
    }
    

    const numericAmount = Number(amount);
    if (!validateAmount(numericAmount, product)) {
      const { min, max, step, faceCurrency } = product?.extra?.range;
      res.status(400).json({
        error: `Amount must be between ${min} and ${max} ${faceCurrency} in steps of ${step}`
      });
      return;
    }

    
    const batchId = await submitOrder({
      productId: product_id,
      amount: numericAmount,
      mobileNumber: phone,
      quantity: req.body.quantity || 1
    });

  

    const confirmResult = await confirmOrder(batchId);
    console.log(confirmResult)
    res.status(200).json({ batch_id: batchId, data: confirmResult });

  } catch (err) {
    console.error('Order processing error:', err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
};

const getProductsHandler = async (req, res) => {
  try {
    const products = await getProducts();
    console.log(req.body);
    const specificProduct = products.find((p) => p.id === 'eyCdaQGJoqopiJ');
    res.send(specificProduct);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

const queryProductListHandler = async (req, res) => {
  try {
    const page = req.query.page || '1';
    const products = await getProducts(page);
    res.status(200).json({ status: 'success', data: products });
  } catch (error) {
    console.error('Error querying product list:', error);
    res.status(500).json({ error: 'Failed to fetch product list' });
  }
};

const checkOrderStatusHandler = async (req, res) => {
  const { batch_id } = req.body;

  if (!batch_id) {
    res.status(400).json({ error: 'Missing required field: batch_id' });
    return;
  }

  try {
    const result = await checkOrderStatus(batch_id);
    res.status(200).json({ data: result });
  } catch (error) {
    console.error('CheckOrder error:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};

module.exports = {
  buyProduct,
  getProductsHandler,
  checkOrderStatusHandler,
  queryProductListHandler
}; 
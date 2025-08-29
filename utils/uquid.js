// utils/uquid.js

const crypto = require('crypto');
const { config } = require('../config.js');

const apiSecret = config.uquidSecretKey || '';
const apiKey = config.uquidApiKey || '';
const baseUrl = `https://shop.uquid.com/partner/${apiKey.slice(0, 32)}/api/`;

const generateSignature = (params) =>
  crypto.createHmac('sha256', apiSecret).update(params).digest('hex');

const makeRequest = async (payload) => {
  const payloadString = JSON.stringify(payload);
  const signature = generateSignature(payloadString);
  const url = `${baseUrl}?api_key=${apiKey}&signature=${signature}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payloadString
  });

  if (!response.ok) {
    throw new Error(`Uquid API request failed with status ${response.status}`);
  }

  return await response.json();
};

const getProducts = async (page = '1') => {
  const payload = {
    action: 'queryProductList',
    nonce: Math.floor(Date.now() / 1000),
    params: { page }
  };

  const result = await makeRequest(payload);
  if (!result.status) throw new Error(result.data?.error || 'Failed to fetch products');
  
  return result.data?.items || [];
};

const getProductById = async (productId) => {
  const products = await getProducts();
  return products.find(p => p.id.toLowerCase() === productId.toLowerCase()) || null;
};

const submitOrder = async ({
  productId,
  amount,
  mobileNumber,
  quantity = 1
}) => {
  const payload = {
    action: 'submitOrder',
    nonce: Math.floor(Date.now() / 1000),
    params: {
      _order_product_id: productId,
      _order_coin: 'usdt',
      _order_mode: 'live',
      _order_quantity: quantity,
      _order_value: amount,
      mobile_number: mobileNumber,
      _order_force_mode: 'force'
    }
  };

  console.log(payload)

  const result = await makeRequest(payload);
  if (!result.status) throw new Error(JSON.stringify(result) || 'SubmitOrder failed');

  const batchId = result.data?.batch_id;
  if (!batchId) throw new Error('Missing batch_id in submitOrder response');

  return batchId;
};

const confirmOrder = async (batchId) => {
  const payload = {
    action: 'confirmOrder',
    nonce: Math.floor(Date.now() / 1000),
    params: { batch_id: batchId }
  };

  const result = await makeRequest(payload);
  if (!result.status) throw new Error(JSON.stringify(result) || 'ConfirmOrder failed');
  return result.data;
};

const checkOrderStatus = async (batchId) => {
  const payload = {
    action: 'checkOrder',
    nonce: Math.floor(Date.now() / 1000),
    params: { batch_id: batchId }
  };

  const result = await makeRequest(payload);
  console.log(result);
  if (!result.status) throw new Error(JSON.stringify(result) || 'CheckOrder failed');
  return result.data;
};

const validateAmount = (amount, product) => {
  const { min, max, step } = product?.extra?.range;
  return !isNaN(amount) && 
         amount >= min && 
         amount <= max && 
         (amount - min) % step === 0;
};

module.exports = {
  getProducts,
  getProductById,
  submitOrder,
  confirmOrder,
  checkOrderStatus,
  validateAmount
}; 
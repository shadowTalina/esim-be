const Joi = require('joi');

const makePaymentSchema = Joi.object({
  route: Joi.string()
    .valid('topup', 'paybill', 'backend-paybill')
    .required()
    .messages({
      'string.base': 'Route must be a string',
      'any.only': 'Route must be either "topup", "paybill", or "backend-paybill"',
      'any.required': 'Route is required',
    }),
  credits: Joi.number()
    .min(0)
    .when('route', {
      is: 'topup',
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    })
    .messages({
      'number.base': 'Credits must be a number',
      'number.min': 'Credits cannot be negative',
      'any.required': 'Credits is required for topup route',
      'any.forbidden': 'Credits should not be provided for paybill or backend-paybill routes',
    }),
  billCost: Joi.number()
    .min(0)
    .when('route', {
      is: Joi.string().valid('paybill', 'backend-paybill'),
      then: Joi.required(),
      otherwise: Joi.forbidden(),
    })
    .messages({
      'number.base': 'Bill cost must be a number',
      'number.min': 'Bill cost cannot be negative',
      'any.required': 'Bill cost is required for paybill and backend-paybill routes',
      'any.forbidden': 'Bill cost should not be provided for topup route',
    }),
  phone: Joi.string()
    .required()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
      'any.required': 'Phone is required',
    }),
  promoCode: Joi.string()
    .allow('')
    .optional()
    .messages({
      'string.base': 'Promo code must be a string',
    }),
  productId: Joi.string()
    .required()
    .messages({
      'string.base': 'Product ID must be a string',
      'string.empty': 'Product ID cannot be empty',
      'any.required': 'Product ID is required',
    }),
});

const updatePaymentStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'completed', 'failed')
    .required()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: pending, completed, failed',
      'any.required': 'Status is required',
    }),
});

module.exports = {
  makePaymentSchema,
  updatePaymentStatusSchema
}; 
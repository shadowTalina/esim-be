import Joi from 'joi';

export const makePaymentSchema = Joi.object({
  planId: Joi.string()
    .required()
    .messages({
      'string.base': 'Plan ID must be a string',
      'string.empty': 'Plan ID cannot be empty',
      'any.required': 'Plan ID is required',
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
    .messages({
      'string.base': 'Promo code must be a string',
    }),
});

export const updatePaymentStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'completed', 'failed')
    .required()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: pending, completed, failed',
      'any.required': 'Status is required',
    }),
}); 
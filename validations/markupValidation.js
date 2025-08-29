const Joi = require('joi');

const createMarkupSchema = Joi.object({
  serviceType: Joi.string()
    .valid('topup', 'paybill', 'backend-paybill')
    .required()
    .messages({
      'string.base': 'Service type must be a string',
      'any.only': 'Service type must be either "topup", "paybill", or "backend-paybill"',
      'any.required': 'Service type is required',
    }),
  percentage: Joi.number()
    .min(0)
    .max(100)
    .required()
    .messages({
      'number.base': 'Percentage must be a number',
      'number.min': 'Percentage cannot be negative',
      'number.max': 'Percentage cannot exceed 100%',
      'any.required': 'Percentage is required',
    }),
});

const updateMarkupSchema = Joi.object({
  serviceType: Joi.string()
    .valid('topup', 'paybill', 'backend-paybill')
    .optional()
    .messages({
      'string.base': 'Service type must be a string',
      'any.only': 'Service type must be either "topup", "paybill", or "backend-paybill"',
    }),
  percentage: Joi.number()
    .min(0)
    .max(100)
    .optional()
    .messages({
      'number.base': 'Percentage must be a number',
      'number.min': 'Percentage cannot be negative',
      'number.max': 'Percentage cannot exceed 100%',
    }),
}).min(1); // At least one field must be provided for update

module.exports = {
  createMarkupSchema,
  updateMarkupSchema,
}; 
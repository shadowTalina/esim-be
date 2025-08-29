const Joi = require('joi');

const createPromoCodeSchema = Joi.object({
  code: Joi.string()
    .required()
    .pattern(/^[A-Z0-9]+$/)
    .messages({
      'string.base': 'Code must be a string',
      'string.empty': 'Code cannot be empty',
      'string.pattern.base': 'Code must contain only uppercase letters and numbers',
      'any.required': 'Code is required',
    }),
  discountPercentage: Joi.number()
    .min(1)
    .max(100)
    .required()
    .messages({
      'number.base': 'Discount percentage must be a number',
      'number.min': 'Discount percentage must be at least 1%',
      'number.max': 'Discount percentage cannot exceed 100%',
      'any.required': 'Discount percentage is required',
    }),
  validUntil: Joi.date()
    .greater('now')
    .required()
    .messages({
      'date.base': 'Valid until must be a valid date',
      'date.greater': 'Valid until must be in the future',
      'any.required': 'Valid until date is required',
    }),
  active: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Active must be a boolean',
    }),
  applicableProducts: Joi.array()
    .items(Joi.string().hex().length(24))
    .optional()
    .messages({
      'array.base': 'Applicable products must be an array',
      'string.hex': 'Product ID must be a valid MongoDB ObjectId',
      'string.length': 'Product ID must be 24 characters long',
    }),
  applicableRoutes: Joi.array()
    .items(Joi.string().valid('topup', 'paybill', 'backend-paybill'))
    .optional()
    .messages({
      'array.base': 'Applicable routes must be an array',
      'any.only': 'Route must be either "topup", "paybill", or "backend-paybill"',
    }),
  description: Joi.string()
    .optional()
    .trim()
    .allow('')
    .max(500)
    .messages({
      'string.base': 'Description must be a string',
      'string.max': 'Description cannot exceed 500 characters',
    }),
  maxUsage: Joi.number()
    .min(1)
    .optional()
    .allow(null)
    .messages({
      'number.base': 'Max usage must be a number',
      'number.min': 'Max usage must be at least 1',
    }),
});

const updatePromoCodeSchema = Joi.object({
  code: Joi.string()
    .optional()
    .pattern(/^[A-Z0-9]+$/)
    .messages({
      'string.base': 'Code must be a string',
      'string.empty': 'Code cannot be empty', 
      'string.pattern.base': 'Code must contain only uppercase letters and numbers'
    }),
  discountPercentage: Joi.number()
    .optional()
    .min(1)
    .max(100)
    .messages({
      'number.base': 'Discount percentage must be a number',
      'number.min': 'Discount percentage must be at least 1%',
      'number.max': 'Discount percentage cannot exceed 100%'
    }),
  validUntil: Joi.date()
    .optional()
    .greater('now')
    .messages({
      'date.base': 'Valid until must be a valid date',
      'date.greater': 'Valid until must be in the future'
    }),
  active: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Active must be a boolean'
    }),
  applicableProducts: Joi.array()
    .items(Joi.string().hex().length(24))
    .optional()
    .messages({
      'array.base': 'Applicable products must be an array',
      'string.hex': 'Product ID must be a valid MongoDB ObjectId',
      'string.length': 'Product ID must be 24 characters long',
    }),
  applicableRoutes: Joi.array()
    .items(Joi.string().valid('topup', 'paybill', 'backend-paybill'))
    .optional()
    .messages({
      'array.base': 'Applicable routes must be an array',
      'any.only': 'Route must be either "topup", "paybill", or "backend-paybill"',
    }),
  description: Joi.string()
    .optional()
    .trim()
    .allow('')
    .max(500)
    .messages({
      'string.base': 'Description must be a string',
      'string.max': 'Description cannot exceed 500 characters',
    }),
  maxUsage: Joi.number()
    .min(1)
    .optional()
    .allow(null)
    .messages({
      'number.base': 'Max usage must be a number',
      'number.min': 'Max usage must be at least 1',
    }),
}).min(1); // At least one field must be provided for update

// Validation schema for attaching products to promo codes
const attachProductsToPromoCodeSchema = Joi.object({
  productIds: Joi.array()
    .items(Joi.string().hex().length(24))
    .min(1)
    .required()
    .messages({
      'array.base': 'Product IDs must be an array',
      'array.min': 'At least one product ID is required',
      'string.hex': 'Product ID must be a valid MongoDB ObjectId',
      'string.length': 'Product ID must be 24 characters long',
      'any.required': 'Product IDs are required',
    }),
});

// Validation schema for attaching routes to promo codes
const attachRoutesToPromoCodeSchema = Joi.object({
  routes: Joi.array()
    .items(Joi.string().valid('topup', 'paybill', 'backend-paybill'))
    .min(1)
    .required()
    .messages({
      'array.base': 'Routes must be an array',
      'array.min': 'At least one route is required',
      'any.only': 'Route must be either "topup", "paybill", or "backend-paybill"',
      'any.required': 'Routes are required',
    }),
});

module.exports = {
  createPromoCodeSchema,
  updatePromoCodeSchema,
  attachProductsToPromoCodeSchema,
  attachRoutesToPromoCodeSchema
}; 
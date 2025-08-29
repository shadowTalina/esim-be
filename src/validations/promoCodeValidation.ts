import Joi from 'joi';

export const createPromoCodeSchema = Joi.object({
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
});

export const updatePromoCodeSchema = Joi.object({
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
}).min(1); // At least one field must be provided for update 
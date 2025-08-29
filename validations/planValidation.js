const Joi = require('joi');

const createPlanSchema = Joi.object({
  name: Joi.string()
    .required()
    .messages({
      'string.base': 'Name must be a string',
      'string.empty': 'Name cannot be empty',
      'any.required': 'Name is required',
    }),
  amount: Joi.number()
    .min(0)
    .required()
    .messages({
      'number.base': 'Amount must be a number',
      'number.min': 'Amount cannot be negative',
      'any.required': 'Amount is required',
    }),
  credits: Joi.number()
    .min(0)
    .required()
    .messages({
      'number.base': 'Credits must be a number',
      'number.min': 'Credits cannot be negative',
      'any.required': 'Credits is required',
    }),
  currency: Joi.string()
    .valid('EGP')
    .required()
    .messages({
      'string.base': 'Currency must be a string',
      'any.only': 'Currency must be EGP',
      'any.required': 'Currency is required',
    }),
  uquidId: Joi.string()
    .required()
    .messages({
      'string.base': 'Zendit offer ID must be a string',
      'any.required': 'Zendit offer ID is required',
    }),
});

const updatePlanSchema = Joi.object({
  name: Joi.string()
    .optional()
    .messages({
      'string.base': 'Name must be a string',
      'string.empty': 'Name cannot be empty',
    }),
  amount: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.base': 'Amount must be a number',
      'number.min': 'Amount cannot be negative',
    }),
  credits: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.base': 'Credits must be a number',
      'number.min': 'Credits cannot be negative',
    }),
  currency: Joi.string()
    .valid('EGP')
    .optional()
    .messages({
      'string.base': 'Currency must be a string',
      'any.only': 'Currency must be EGP',
    }),
  uquidId: Joi.string()
    .optional()
    .messages({
      'string.base': 'Zendit offer ID must be a string',
    }),
  status: Joi.string()
    .valid('active', 'inactive')
    .optional()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be either "active" or "inactive"',
    }),
}).min(1); // At least one field must be provided for update

module.exports = {
  createPlanSchema,
  updatePlanSchema
}; 
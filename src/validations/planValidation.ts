import Joi from 'joi';

export const createPlanSchema = Joi.object({
  status: Joi.string()
    .valid('active', 'inactive')
    .required()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: active, inactive',
      'any.required': 'Status is required',
    }),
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
      'number.min': 'Amount must be greater than or equal to 0',
      'any.required': 'Amount is required',
    }),
  cycle: Joi.string()
    .valid('year')
    .default('year')
    .messages({
      'string.base': 'Cycle must be a string',
      'any.only': 'Cycle must be "year"',
    }),
  features: Joi.array()
    .items(Joi.string())
    .required()
    .messages({
      'array.base': 'Features must be an array',
      'array.includesRequiredUnknowns': 'Features must contain only strings',
      'any.required': 'Features are required',
    }),
  topUpCycle: Joi.string()
    .valid('weekly', 'monthly', 'yearly', '1 hour', '3 months', '6 months')
    .required()
    .messages({
      'string.base': 'Top-up cycle must be a string',
      'any.only': 'Top-up cycle must be one of: weekly, monthly, yearly, 1 hour, 3 months, 6 months',
      'any.required': 'Top-up cycle is required',
    }),
  topUpAmount: Joi.number()
    .min(0)
    .required()
    .messages({
      'number.base': 'Top-up amount must be a number',
      'number.min': 'Top-up amount must be greater than or equal to 0',
      'any.required': 'Top-up amount is required',
    }),
  currency: Joi.string()
    .valid('USD', 'AUD', 'GBP', 'EUR', 'INR')
    .required()
    .messages({
      'string.base': 'Currency must be a string',
      'any.only': 'Currency must be one of: USD, AUD, GBP, EUR, INR',
      'any.required': 'Currency is required',
    }),
  zenditOfferId: Joi.string()
    .required()
    .messages({
      'string.base': 'Zendit offer ID must be a string',
      'any.required': 'Zendit offer ID is required',
    }),
  operator: Joi.string()
    // .valid('Orange', 'Ooredoo', 'TunisieTelecom')
    .required()
    .messages({
      'string.base': 'Operator must be a string',
      'any.required': 'Operator is required',
    }),
});

export const updatePlanSchema = Joi.object({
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
      'number.min': 'Amount must be greater than or equal to 0',
    }),
  cycle: Joi.string()
    .valid('year')
    .optional()
    .messages({
      'string.base': 'Cycle must be a string',
      'any.only': 'Cycle must be "year"',
    }),
  features: Joi.array()
    .items(Joi.string())
    .optional()
    .messages({
      'array.base': 'Features must be an array',
      'array.includesRequiredUnknowns': 'Features must contain only strings',
    }),
  topUpCycle: Joi.string()
    .valid('weekly', 'monthly', 'yearly', '1 hour', '3 months', '6 months')
    .optional()
    .messages({
      'string.base': 'Top-up cycle must be a string',
      'any.only': 'Top-up cycle must be one of: weekly, monthly, yearly, 1 hour, 3 months, 6 months',
    }),
  topUpAmount: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.base': 'Top-up amount must be a number',
      'number.min': 'Top-up amount must be greater than or equal to 0',
    }),
  currency: Joi.string()
    .valid('USD', 'AUD', 'GBP', 'EUR', 'INR')
    .optional()
    .messages({
      'string.base': 'Currency must be a string',
      'string.empty': 'Currency cannot be empty',
    }),
  zenditOfferId: Joi.string()
    .optional()
    .messages({
      'string.base': 'Zendit offer ID must be a string',
    }),
  status: Joi.string()
    .valid('active', 'inactive')
    .optional()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: active, inactive',
    }),
  operator: Joi.string()
    .optional()
    .messages({
      'string.base': 'Operator must be a string',
    }),
}).min(1); // At least one field must be provided for update 
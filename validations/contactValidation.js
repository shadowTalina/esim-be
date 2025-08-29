const Joi = require('joi');

const createContactSchema = Joi.object({
  reason: Joi.string()
    .valid('Complain', 'Refund', 'Suggest')
    .required()
    .messages({
      'string.base': 'Reason must be a string',
      'string.empty': 'Reason cannot be empty',
      'any.only': 'Reason must be one of: Complain, Refund, Suggest',
      'any.required': 'Reason is required',
    }),
  subject: Joi.string()
    .min(3)
    .max(200)
    .required()
    .messages({
      'string.base': 'Subject must be a string',
      'string.empty': 'Subject cannot be empty',
      'string.min': 'Subject must be at least {#limit} characters long',
      'string.max': 'Subject cannot exceed {#limit} characters',
      'any.required': 'Subject is required',
    }),
  contactNumber: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .min(10)
    .max(20)
    .required()
    .messages({
      'string.base': 'Contact number must be a string',
      'string.empty': 'Contact number cannot be empty',
      'string.pattern.base': 'Contact number must be a valid phone number',
      'string.min': 'Contact number must be at least {#limit} characters long',
      'string.max': 'Contact number cannot exceed {#limit} characters',
      'any.required': 'Contact number is required',
    }),
  message: Joi.string()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.base': 'Message must be a string',
      'string.empty': 'Message cannot be empty',
      'string.min': 'Message must be at least {#limit} characters long',
      'string.max': 'Message cannot exceed {#limit} characters',
      'any.required': 'Message is required',
    }),
});

const updateContactSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'in_progress', 'resolved', 'closed')
    .messages({
      'string.base': 'Status must be a string',
      'string.empty': 'Status cannot be empty',
      'any.only': 'Status must be one of: pending, in_progress, resolved, closed',
    }),
  reason: Joi.string()
    .valid('Complain', 'Refund', 'Suggest')
    .messages({
      'string.base': 'Reason must be a string',
      'string.empty': 'Reason cannot be empty',
      'any.only': 'Reason must be one of: Complain, Refund, Suggest',
    }),
  subject: Joi.string()
    .min(3)
    .max(200)
    .messages({
      'string.base': 'Subject must be a string',
      'string.empty': 'Subject cannot be empty',
      'string.min': 'Subject must be at least {#limit} characters long',
      'string.max': 'Subject cannot exceed {#limit} characters',
    }),
  contactNumber: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .min(10)
    .max(20)
    .messages({
      'string.base': 'Contact number must be a string',
      'string.empty': 'Contact number cannot be empty',
      'string.pattern.base': 'Contact number must be a valid phone number',
      'string.min': 'Contact number must be at least {#limit} characters long',
      'string.max': 'Contact number cannot exceed {#limit} characters',
    }),
  message: Joi.string()
    .min(10)
    .max(1000)
    .messages({
      'string.base': 'Message must be a string',
      'string.empty': 'Message cannot be empty',
      'string.min': 'Message must be at least {#limit} characters long',
      'string.max': 'Message cannot exceed {#limit} characters',
    }),
});

module.exports = {
  createContactSchema,
  updateContactSchema,
};

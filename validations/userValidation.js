const Joi = require('joi');

const registerSchema = Joi.object({
email: Joi.string()
  .min(5)
  .max(50)
  .email()
  .required()
  .messages({
    'string.base': 'Email must be a string',
    'string.empty': 'Email cannot be empty',
    'string.min': 'Email must be at least {#limit} characters long',
    'string.max': 'Email cannot exceed {#limit} characters',
    'string.email': 'Email must be a valid email address',
    'any.required': 'Email is required',
  }),

  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'string.min': 'Password must be at least {#limit} characters long',
      'any.required': 'Password is required',
    }),
  phone: Joi.string()
    .optional()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
    }),

});

const loginSchema = Joi.object({
  phone: Joi.string()
    .optional()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
    }),
  email: Joi.string()
    .optional()
    .email()
    .messages({
      'string.base': 'Email must be a string',
      'string.email': 'Email must be a valid email address',
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'any.required': 'Password is required',
    }),
 
});

const updateUserSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.base': 'Name must be a string',
      'string.empty': 'Name cannot be empty', 
      'string.min': 'Name must be at least {#limit} characters long',
      'string.max': 'Name cannot exceed {#limit} characters',
    }),

  age: Joi.date()
    .optional()
    .messages({
      'date.base': 'Date of birth must be a date',
    }),

  email: Joi.string().optional().email().message('Please insert a valid email'),

  phone: Joi.string()
    .optional()
    .trim()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
    }),

  fcmToken: Joi.string()
    .optional()
    .trim()
    .messages({
      'string.base': 'FCM token must be a string',
      'string.empty': 'FCM token cannot be empty',
    })

}).min(1); // At least one field must be provided for update

module.exports = {
  registerSchema,
  loginSchema,
  updateUserSchema
}; 
import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.base': 'Name must be a string',
      'string.empty': 'Name cannot be empty',
      'string.min': 'Name must be at least {#limit} characters long',
      'string.max': 'Name cannot exceed {#limit} characters',
      'any.required': 'Name is required',
    }),
  role: Joi.string()
    .valid('user', 'admin')
    .required()
    .messages({
      'string.base': 'Role must be a string',
      'any.only': 'Role must be either "user" or "admin"',
    }),
  dob: Joi.date()
    .required()
    .messages({
      'date.base': 'Date of birth must be a date',
      'any.required': 'Date of birth is required',
    }),
  country: Joi.string()
    .required()
    .messages({
      'string.base': 'Country must be a string',
      'any.required': 'Country is required',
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
    .required()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
      'any.required': 'Phone is required',
    }),
  // operator: Joi.string()
  //   .valid('Orange', 'Ooredoo', 'TunisieTelecom')
  //   .required()
  //   .messages({
  //     'string.base': 'Operator must be a string',
  //     'any.only': 'Operator must be either "Orange", "Ooredoo", or "TunisieTelecom"',
  //     'any.required': 'Operator is required',
  //   }),
});

export const loginSchema = Joi.object({
  phone: Joi.string()
    .required()
    .messages({
      'string.base': 'Phone must be a string',
      'string.empty': 'Phone cannot be empty',
      'any.required': 'Phone is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'any.required': 'Password is required',
    }),
  role: Joi.string()
    .valid('user', 'admin')
    .optional()
    .default('user')
    .messages({
      'string.base': 'Role must be a string',
      'any.only': 'Role must be either "user" or "admin"',
    }),
});

export const updateUserSchema = Joi.object({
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
  operator: Joi.string()
    .valid('Orange', 'Ooredoo', 'TunisieTelecom')
    .optional()
    .messages({
      'string.base': 'Operator must be a string',
      'any.only': 'Operator must be either "Orange", "Ooredoo", or "TunisieTelecom"',
    }),
  dob: Joi.date()
    .optional()
    .messages({
      'date.base': 'Date of birth must be a date',
    }),
  country: Joi.string()
    .optional()
    .messages({
      'string.base': 'Country must be a string',
    }),
  active: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Active must be a boolean',
    }),
}).min(1); // At least one field must be provided for update 
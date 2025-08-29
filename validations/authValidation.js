const Joi = require('joi');

const registerSchema = Joi.object({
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
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'string.min': 'Password must be at least {#limit} characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'string.base': 'Confirm password must be a string',
      'string.empty': 'Confirm password cannot be empty',
      'any.only': 'Passwords do not match',
      'any.required': 'Confirm password is required',
    }),
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'any.required': 'Password is required',
    }),
});

const socialRegisterSchema = Joi.object({
  email: Joi.string().email().required(),
  is_google: Joi.boolean().optional(),
  is_apple: Joi.boolean().optional(),
}).custom((value, helpers) => {
  if (!value.is_google && !value.is_apple) {
    return helpers.error('any.custom', 'Either is_google or is_apple must be true');
  }
  return value;
}, 'social provider check');

const socialLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  is_google: Joi.boolean().optional(),
  is_apple: Joi.boolean().optional(),
}).custom((value, helpers) => {
  if (!value.is_google && !value.is_apple) {
    return helpers.error('any.custom', 'Either is_google or is_apple must be true');
  }
  return value;
}, 'social provider check');

const verifyEmailSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  verificationCode: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.base': 'Verification code must be a string',
      'string.empty': 'Verification code cannot be empty',
      'string.length': 'Verification code must be exactly 6 digits',
      'string.pattern.base': 'Verification code must be 6 digits',
      'any.required': 'Verification code is required',
    }),
});

const resendVerificationSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
    .messages({
      'string.base': 'Refresh token must be a string',
      'string.empty': 'Refresh token cannot be empty',
      'any.required': 'Refresh token is required',
    }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email must be a string',
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'string.base': 'Token must be a string',
      'string.empty': 'Token cannot be empty',
      'any.required': 'Token is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password cannot be empty',
      'string.min': 'Password must be at least {#limit} characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),

});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      'string.base': 'Current password must be a string',
      'string.empty': 'Current password cannot be empty',
      'any.required': 'Current password is required',
    }),
  newPassword: Joi.string()
    .required()
    .messages({
      'string.base': 'New password must be a string',
      'string.empty': 'New password cannot be empty',
      'string.min': 'New password must be at least {#limit} characters long',
      'string.pattern.base': 'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'New password is required',
    }),
 
});

const socialSetPasswordSchema = Joi.object({
  newPassword: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.base': 'New password must be a string',
      'string.empty': 'New password cannot be empty',
      'string.min': 'New password must be at least {#limit} characters long',
      'any.required': 'New password is required',
    }),
  is_google: Joi.boolean().optional(),
  is_apple: Joi.boolean().optional(),
}).custom((value, helpers) => {
  if (!value.is_google && !value.is_apple) {
    return helpers.error('any.custom', 'Either is_google or is_apple must be true');
  }
  return value;
}, 'social provider check');

module.exports = {
  registerSchema,
  loginSchema,
  socialRegisterSchema,
  socialLoginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema
  ,socialSetPasswordSchema
}; 
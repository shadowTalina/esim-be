const Joi = require('joi');

const updateTopUpStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'completed', 'failed')
    .required()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: pending, completed, failed',
      'any.required': 'Status is required',
    }),
});

module.exports = {
  updateTopUpStatusSchema
}; 
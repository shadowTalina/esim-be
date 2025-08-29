const { AppError } = require('../middleware/errorHandler.js');
const { MarkupService } = require('../services/markupService.js');
const { createMarkupSchema, updateMarkupSchema } = require('../validations/markupValidation.js');

// Get all markups (admin only)
const getAllMarkups = async (req, res, next) => {
  try {
    const markups = await MarkupService.getAllMarkups();

    res.status(200).json({
      status: 'success',
      data: markups,
    });
  } catch (error) {
    next(error);
  }
};

// Get markup by service type (public)
const getMarkupByServiceType = async (req, res, next) => {
  try {
    const { serviceType } = req.params;

    if (!['topup', 'paybill', 'backend-paybill'].includes(serviceType)) {
      return next(new AppError('Invalid service type. Must be "topup", "paybill", or "backend-paybill"', 400));
    }

    const markup = await MarkupService.getMarkupByServiceType(serviceType);

    if (!markup) {
      return next(new AppError('Markup not found for this service type', 404));
    }

    res.status(200).json({
      status: 'success',
      data: markup,
    });
  } catch (error) {
    next(error);
  }
};

// Get markup by ID (admin only)
const getMarkupById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const markup = await MarkupService.getMarkupById(id);

    if (!markup) {
      return next(new AppError('Markup not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: markup,
    });
  } catch (error) {
    next(error);
  }
};

// Create a new markup (admin only)
const createMarkup = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = createMarkupSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { serviceType, percentage } = req.body;

    // Check if markup already exists for this service type
    const existingMarkup = await MarkupService.getMarkupByServiceType(serviceType);
    if (existingMarkup) {
      return next(new AppError(`Markup already exists for service type: ${serviceType}`, 400));
    }

    const markup = await MarkupService.createMarkup({
      serviceType,
      percentage,
    });

    if (!markup) {
      return next(new AppError('Failed to create markup', 400));
    }

    res.status(201).json({
      status: 'success',
      data: markup,
    });
  } catch (error) {
    next(new AppError('An error occurred while creating the markup', 500));
  }
};

// Update markup (admin only)
const updateMarkup = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = updateMarkupSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { id } = req.params;
    const data = req.body;

    // Get the existing markup
    const existingMarkup = await MarkupService.getMarkupById(id);
    if (!existingMarkup) {
      return next(new AppError('Markup not found', 404));
    }

    // If service type is being updated, check if it conflicts with existing markup
    if (data.serviceType && data.serviceType !== existingMarkup.serviceType) {
      const conflictingMarkup = await MarkupService.getMarkupByServiceType(data.serviceType);
      if (conflictingMarkup) {
        return next(new AppError(`Markup already exists for service type: ${data.serviceType}`, 400));
      }
    }

    const markup = await MarkupService.updateMarkup(id, data);

    if (!markup) {
      return next(new AppError('Failed to update markup', 400));
    }

    res.status(200).json({
      status: 'success',
      data: markup,
    });
  } catch (error) {
    next(new AppError('An error occurred while updating the markup', 500));
  }
};

// Update markup by service type (admin only)
const updateMarkupByServiceType = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = updateMarkupSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { serviceType } = req.params;
    const data = req.body;

    if (!['topup', 'paybill', 'backend-paybill'].includes(serviceType)) {
      return next(new AppError('Invalid service type. Must be "topup", "paybill", or "backend-paybill"', 400));
    }

    // Get the existing markup
    const existingMarkup = await MarkupService.getMarkupByServiceType(serviceType);
    if (!existingMarkup) {
      return next(new AppError('Markup not found for this service type', 404));
    }

    const markup = await MarkupService.updateMarkupByServiceType(serviceType, data);

    if (!markup) {
      return next(new AppError('Failed to update markup', 400));
    }

    res.status(200).json({
      status: 'success',
      data: markup,
    });
  } catch (error) {
    next(new AppError('An error occurred while updating the markup', 500));
  }
};

// Delete markup (admin only)
const deleteMarkup = async (req, res, next) => {
  try {
    const { id } = req.params;

    const markup = await MarkupService.deleteMarkup(id);

    if (!markup) {
      return next(new AppError('Markup not found', 404));
    }

    res.status(200).json({
      status: 'success',
      message: 'Markup deleted successfully',
    });
  } catch (error) {
    next(new AppError('An error occurred while deleting the markup', 500));
  }
};

module.exports = {
  getAllMarkups,
  getMarkupByServiceType,
  getMarkupById,
  createMarkup,
  updateMarkup,
  updateMarkupByServiceType,
  deleteMarkup,
}; 
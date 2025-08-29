const { AppError } = require('../middleware/errorHandler.js');
const { PromoCodeService } = require('../services/promoCodeService.js');
const { createPromoCodeSchema, updatePromoCodeSchema, attachProductsToPromoCodeSchema, attachRoutesToPromoCodeSchema } = require('../validations/promoCodeValidation.js');

// Get all promo codes (admin only)
const getAllPromoCodes = async (req, res, next) => {
  try {
    const { active = true } = req.query;
    const promoCodes = await PromoCodeService.getAllPromoCodes({ active });

    res.status(200).json({
      status: 'success',
      data: promoCodes,
    });
  } catch (error) {
    next(error);
  }
};

// Create a new promo code (admin only)
const createPromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = createPromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const existingPromoCode = await PromoCodeService.getPromoCodeByCode(req.body.code);
    if (existingPromoCode) {
      return next(new AppError('Promo code already exists', 400));
    }

    const promoCode = await PromoCodeService.createPromoCode(req.body);

    if (!promoCode) {
      return next(new AppError('Failed to create promo code', 500));
    }

    res.status(201).json({
      status: 'success',
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Update promo code (admin only)
const updatePromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = updatePromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    // Check if code is being updated and if it already exists
    if (req.body.code) {
      const existingPromoCode = await PromoCodeService.getPromoCodeByCode(req.body.code);
      if (existingPromoCode && existingPromoCode._id.toString() !== req.params.id) {
        return next(new AppError('Promo code already exists', 400));
      }
    }

    const promoCode = await PromoCodeService.updatePromoCode(req.params.id, req.body);

    if (!promoCode) {
      return next(new AppError('Promo code not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Delete promo code (admin only)
const deletePromoCode = async (req, res, next) => {
  try {
    const promoCode = await PromoCodeService.deletePromoCode(req.params.id);

    if (!promoCode) {
      return next(new AppError('Promo code not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        message: 'Promo code deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get promo code details (admin only)
const getPromoCodeDetails = async (req, res, next) => {
  try {
    const promoCode = await PromoCodeService.getPromoCodeById(req.params.id);

    if (!promoCode) {
      return next(new AppError('Promo code not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Validate promo code
const validatePromoCode = async (req, res, next) => {
  try {
    const { code } = req.params;
    const { productId, route } = req.query; // Optional product ID and route to validate against
    
    const validationResult = await PromoCodeService.validatePromoCode(code, productId, route);

    if (!validationResult.valid) {
      return next(new AppError(validationResult.message, 400));
    }    

    res.status(200).json({
      status: 'success',
      data: validationResult.promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Attach products to a promo code (admin only)
const attachProductsToPromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = attachProductsToPromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { productIds } = req.body;
    const result = await PromoCodeService.attachProductsToPromoCode(req.params.id, productIds);

    if (!result.success) {
      return next(new AppError(result.message, 400));
    }

    res.status(200).json({
      status: 'success',
      data: result.promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Remove products from a promo code (admin only)
const removeProductsFromPromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = attachProductsToPromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { productIds } = req.body;
    const result = await PromoCodeService.removeProductsFromPromoCode(req.params.id, productIds);

    if (!result.success) {
      return next(new AppError(result.message, 400));
    }

    res.status(200).json({
      status: 'success',
      data: result.promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Attach routes to a promo code (admin only)
const attachRoutesToPromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = attachRoutesToPromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { routes } = req.body;
    const result = await PromoCodeService.attachRoutesToPromoCode(req.params.id, routes);

    if (!result.success) {
      return next(new AppError(result.message, 400));
    }

    res.status(200).json({
      status: 'success',
      data: result.promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Remove routes from a promo code (admin only)
const removeRoutesFromPromoCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = attachRoutesToPromoCodeSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { routes } = req.body;
    const result = await PromoCodeService.removeRoutesFromPromoCode(req.params.id, routes);

    if (!result.success) {
      return next(new AppError(result.message, 400));
    }

    res.status(200).json({
      status: 'success',
      data: result.promoCode,
    });
  } catch (error) {
    next(error);
  }
};

// Get promo codes by product
const getPromoCodesByProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const promoCodes = await PromoCodeService.getPromoCodesByProduct(productId);

    res.status(200).json({
      status: 'success',
      data: promoCodes,
    });
  } catch (error) {
    next(error);
  }
};

// Get promo codes by route
const getPromoCodesByRoute = async (req, res, next) => {
  try {
    const { route } = req.params;
    
    if (!['topup', 'paybill', 'backend-paybill'].includes(route)) {
      return next(new AppError('Invalid route. Must be either "topup", "paybill", or "backend-paybill"', 400));
    }

    const promoCodes = await PromoCodeService.getPromoCodesByRoute(route);

    res.status(200).json({
      status: 'success',
      data: promoCodes,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
  getPromoCodeDetails,
  validatePromoCode,
  attachProductsToPromoCode,
  removeProductsFromPromoCode,
  attachRoutesToPromoCode,
  removeRoutesFromPromoCode,
  getPromoCodesByProduct,
  getPromoCodesByRoute
}; 
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { PromoCodeService } from '../services/promoCodeService';
import { createPromoCodeSchema, updatePromoCodeSchema } from '../validations/promoCodeValidation';

// Get all promo codes (admin only)
export const getAllPromoCodes = async (req: Request, res: Response, next: NextFunction) => {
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
export const createPromoCode = async (req: Request, res: Response, next: NextFunction) => {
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
export const updatePromoCode = async (req: Request, res: Response, next: NextFunction) => {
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
export const deletePromoCode = async (req: Request, res: Response, next: NextFunction) => {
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
export const getPromoCodeDetails = async (req: Request, res: Response, next: NextFunction) => {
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
export const validatePromoCode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code } = req.params;
    const promoCode = await PromoCodeService.validatePromoCode(code);

    if (!promoCode) {
      return next(new AppError('Invalid or expired promo code', 400));
    }    

    res.status(200).json({
      status: 'success',
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
};

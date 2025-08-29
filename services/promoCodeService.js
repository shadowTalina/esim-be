const { PromoCode } = require('../models/PromoCode.js');
const { Plan } = require('../models/Plan.js');

class PromoCodeService {
  // Get all promo codes with populated products
  static async getAllPromoCodes(query) {
    try {
      return await PromoCode.find(query)
        .populate('applicableProducts', 'name amount credits currency')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get promo code by ID with populated products
  static async getPromoCodeById(id) {
    try {
      return await PromoCode.findById(id)
        .populate('applicableProducts', 'name amount credits currency')
        .lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get promo code by code with populated products
  static async getPromoCodeByCode(code) {
    try {
      return await PromoCode.findOne({ code: code.toUpperCase() })
        .populate('applicableProducts', 'name amount credits currency')
        .lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create new promo code
  static async createPromoCode(promoCodeData) {
    try {
      // Ensure code is uppercase
      if (promoCodeData.code) {
        promoCodeData.code = promoCodeData.code.toUpperCase();
      }
      
      return await PromoCode.create(promoCodeData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update promo code
  static async updatePromoCode(id, promoCodeData) {
    try {
      // Ensure code is uppercase if provided
      if (promoCodeData.code) {
        promoCodeData.code = promoCodeData.code.toUpperCase();
      }
      
      return await PromoCode.findByIdAndUpdate(
        id,
        promoCodeData,
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Delete promo code
  static async deletePromoCode(id) {
    try {
      return await PromoCode.findByIdAndDelete(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Validate promo code for a specific product and route
  static async validatePromoCode(code, productId = null, route = null) {
    try {
      const promoCode = await PromoCode.findOne({
        code: code.toUpperCase(),
        active: true,
        validUntil: { $gt: new Date() },
      });

      if (!promoCode) {
        return { valid: false, message: 'Promo code not found or inactive' };
      }

      // Check if promo code is still valid (not expired, active, has usage left)
      if (!promoCode.isValid()) {
        return { valid: false, message: 'Promo code has expired or reached usage limit' };
      }

      // If both productId and route are provided, check if promo code can be used with this combination
      if (productId && route) {
        if (!promoCode.canBeUsedWithProductAndRoute(productId, route)) {
          return { valid: false, message: 'Promo code cannot be used with this product and route combination' };
        }
      }
      // If only productId is provided, check if promo code can be used with this product
      else if (productId && !promoCode.canBeUsedWithProduct(productId)) {
        return { valid: false, message: 'Promo code cannot be used with this product' };
      }
      // If only route is provided, check if promo code can be used with this route
      else if (route && !promoCode.canBeUsedWithRoute(route)) {
        return { valid: false, message: 'Promo code cannot be used with this route' };
      }

      return { valid: true, promoCode: promoCode.toObject() };
    } catch (error) {
      console.log(error);
      return { valid: false, message: 'Error validating promo code' };
    }
  }

  // Attach products to a promo code
  static async attachProductsToPromoCode(promoCodeId, productIds) {
    try {
      // Verify that all product IDs exist
      const existingProducts = await Plan.find({ _id: { $in: productIds } });
      if (existingProducts.length !== productIds.length) {
        return { success: false, message: 'Some products not found' };
      }

      const promoCode = await PromoCode.findByIdAndUpdate(
        promoCodeId,
        { $addToSet: { applicableProducts: { $each: productIds } } },
        { new: true, runValidators: true }
      ).populate('applicableProducts', 'name amount credits currency');

      if (!promoCode) {
        return { success: false, message: 'Promo code not found' };
      }

      return { success: true, promoCode };
    } catch (error) {
      console.log(error);
      return { success: false, message: 'Error attaching products to promo code' };
    }
  }

  // Remove products from a promo code
  static async removeProductsFromPromoCode(promoCodeId, productIds) {
    try {
      const promoCode = await PromoCode.findByIdAndUpdate(
        promoCodeId,
        { $pull: { applicableProducts: { $in: productIds } } },
        { new: true, runValidators: true }
      ).populate('applicableProducts', 'name amount credits currency');

      if (!promoCode) {
        return { success: false, message: 'Promo code not found' };
      }

      return { success: true, promoCode };
    } catch (error) {
      console.log(error);
      return { success: false, message: 'Error removing products from promo code' };
    }
  }

  // Get promo codes by product
  static async getPromoCodesByProduct(productId) {
    try {
      return await PromoCode.find({
        $or: [
          { applicableProducts: productId },
          { applicableProducts: { $size: 0 } }, // Promo codes that can be used with any product
          { applicableProducts: { $exists: false } } // Legacy promo codes without applicableProducts
        ],
        active: true,
        validUntil: { $gt: new Date() }
      }).populate('applicableProducts', 'name amount credits currency').lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Increment usage count for a promo code
  static async incrementUsage(promoCodeId) {
    try {
      const promoCode = await PromoCode.findById(promoCodeId);
      if (!promoCode) {
        return { success: false, message: 'Promo code not found' };
      }

      await promoCode.incrementUsage();
      return { success: true };
    } catch (error) {
      console.log(error);
      return { success: false, message: 'Error incrementing usage' };
    }
  }

  // Attach routes to a promo code
  static async attachRoutesToPromoCode(promoCodeId, routes) {
    try {
      // Validate routes
      const validRoutes = ['topup', 'paybill', 'backend-paybill'];
      const invalidRoutes = routes.filter(route => !validRoutes.includes(route));
      if (invalidRoutes.length > 0) {
        return { success: false, message: `Invalid routes: ${invalidRoutes.join(', ')}` };
      }

      const promoCode = await PromoCode.findByIdAndUpdate(
        promoCodeId,
        { $addToSet: { applicableRoutes: { $each: routes } } },
        { new: true, runValidators: true }
      ).populate('applicableProducts', 'name amount credits currency');

      if (!promoCode) {
        return { success: false, message: 'Promo code not found' };
      }

      return { success: true, promoCode };
    } catch (error) {
      console.log(error);
      return { success: false, message: 'Error attaching routes to promo code' };
    }
  }

  // Remove routes from a promo code
  static async removeRoutesFromPromoCode(promoCodeId, routes) {
    try {
      const promoCode = await PromoCode.findByIdAndUpdate(
        promoCodeId,
        { $pull: { applicableRoutes: { $in: routes } } },
        { new: true, runValidators: true }
      ).populate('applicableProducts', 'name amount credits currency');

      if (!promoCode) {
        return { success: false, message: 'Promo code not found' };
      }

      return { success: true, promoCode };
    } catch (error) {
      console.log(error);
      return { success: false, message: 'Error removing routes from promo code' };
    }
  }

  // Get promo codes by route
  static async getPromoCodesByRoute(route) {
    try {
      return await PromoCode.find({
        $or: [
          { applicableRoutes: route },
          { applicableRoutes: { $size: 0 } }, // Promo codes that can be used with any route
          { applicableRoutes: { $exists: false } } // Legacy promo codes without applicableRoutes
        ],
        active: true,
        validUntil: { $gt: new Date() }
      }).populate('applicableProducts', 'name amount credits currency').lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }
}

module.exports = { PromoCodeService }; 
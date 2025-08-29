import { PromoCode } from '../models/PromoCode';
import { IPromoCode } from '../models/PromoCode';

export class PromoCodeService {
  // Get all promo codes
  static async getAllPromoCodes(query: Record<string, any>) {
    try {
      return await PromoCode.find(query).sort({ createdAt: -1 }).lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get promo code by ID
  static async getPromoCodeById(id: string) {
    try {
      return await PromoCode.findById(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get promo code by code
  static async getPromoCodeByCode(code: string) {
    try {
      return await PromoCode.findOne({ code: code.toUpperCase() }).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create new promo code
  static async createPromoCode(promoCodeData: Partial<IPromoCode>) {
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
  static async updatePromoCode(id: string, promoCodeData: Partial<IPromoCode>) {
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
  static async deletePromoCode(id: string) {
    try {
      return await PromoCode.findByIdAndDelete(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Validate promo code
  static async validatePromoCode(code: string) {
    try {
      const promoCode = await PromoCode.findOne({
        code: code.toUpperCase(),
        active: true,
        validUntil: { $gt: new Date() },
      }).lean();

      return promoCode;
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

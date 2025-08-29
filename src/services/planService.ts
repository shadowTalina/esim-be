import { Plan } from '../models/Plan';
import { IPlan } from '../models/Plan';

export class PlanService {
  // Get all plans
  static async getAllPlans(query: Record<string, any> ) {
    try {
      return await Plan.find(query).sort({ createdAt: -1 }).lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get plan by ID
  static async getPlanById(id: string) {
    try {
      return await Plan.findById(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create plan
  static async createPlan(planData: Partial<IPlan>) {
    try {
      return await Plan.create(planData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update plan
  static async updatePlan(id: string, planData: Partial<IPlan>) {
    try {
      return await Plan.findByIdAndUpdate(
        id,
        planData,
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Delete plan
  static async deletePlan(id: string) {
    try {
      return await Plan.findByIdAndDelete(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }
} 
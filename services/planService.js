const { Plan } = require('../models/Plan.js');

class PlanService {
  // Get all plans
  static async getAllPlans(query) {
    try {
      return await Plan.find().select('-uquidId').sort({ createdAt: -1 }).lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get plan by ID
  static async getPlanById(id) {
    try {
      return await Plan.findById(id).select('-uquidId').lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create plan
  static async createPlan(planData) {
    try {
      return await Plan.create(planData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update plan
  static async updatePlan(id, planData) {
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
  static async deletePlan(id) {
    try {
      return await Plan.findByIdAndDelete(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

module.exports = { PlanService }; 
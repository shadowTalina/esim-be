const { Markup } = require('../models/Markup.js');

class MarkupService {
  // Get all markups
  static async getAllMarkups() {
    try {
      return await Markup.find().sort({ createdAt: -1 }).lean();
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  // Get markup by ID
  static async getMarkupById(id) {
    try {
      return await Markup.findById(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Get markup by service type
  static async getMarkupByServiceType(serviceType) {
    try {
      return await Markup.findOne({ serviceType }).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Create markup
  static async createMarkup(markupData) {
    try {
      return await Markup.create(markupData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update markup
  static async updateMarkup(id, markupData) {
    try {
      return await Markup.findByIdAndUpdate(
        id,
        markupData,
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Update markup by service type
  static async updateMarkupByServiceType(serviceType, markupData) {
    try {
      return await Markup.findOneAndUpdate(
        { serviceType },
        markupData,
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  // Delete markup
  static async deleteMarkup(id) {
    try {
      return await Markup.findByIdAndDelete(id).lean();
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

module.exports = { MarkupService }; 
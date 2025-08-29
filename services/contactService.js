const { Contact } = require('../models/Contact.js');

class ContactService {
  static async create(contactData) {
    try {
      return await Contact.create(contactData);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findById(id) {
    try {
      return await Contact.findById(id).populate('user', 'name email phone');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByUser(userId) {
    try {
      return await Contact.find({ user: userId })
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 });
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  static async getAll(query = {}) {
    try {
      return await Contact.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 });
    } catch (error) {
      console.log(error);
      return [];
    }
  }

  static async update(id, data) {
    try {
      return await Contact.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
      ).populate('user', 'name email phone');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async delete(id) {
    try {
      return await Contact.findByIdAndDelete(id);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async getStats() {
    try {
      const stats = await Contact.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);
      
      const total = await Contact.countDocuments();
      
      return {
        total,
        byStatus: stats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      };
    } catch (error) {
      console.log(error);
      return { total: 0, byStatus: {} };
    }
  }
}

module.exports = { ContactService };

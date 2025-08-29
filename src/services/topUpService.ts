import { TopUp, ITopUp } from '../models/TopUp';
import { Types } from 'mongoose';

export class TopUpService {
  // Get all top-ups for a user
  static async getUserTopUps(userId: string) {
    try {
      return TopUp.find({ user: new Types.ObjectId(userId) })
        .populate('payment')
        .populate('user', 'name email phone country')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error)
      return []
    }
  }

  // Get all top-ups (admin only)
  static async getAllTopUps(query: Record<string, any>) {
    try {
      return TopUp.find(query)
        .populate('payment')
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      console.log(error)
      return []
    }
  }

  // Create a new top-up
  static async createTopUp(data: Partial<ITopUp>) {
    try {
      return TopUp.create(data);
    } catch (error) {
      console.log(error)
      return null
    }
  }

  // Update the status of a top-up
  static async updateStatus(id: string, status: 'pending' | 'completed' | 'failed') {
    try {
      return await TopUp.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
      ).lean();
    } catch (error) {
      console.log(error)
      return null
    }
  }

  // Get a top-up by ID
  static async getTopUpById(id: string) {
    try {
      return await TopUp.findById(id)
        .populate('payment')
        .populate('user', 'name email role')
        .lean();
    } catch (error) {
      console.log(error)
      return null
    }
  }
} 
import { User, IUser } from '../models/User';
import { Payment } from '../models/Payment';
import { TopUp } from '../models/TopUp';

export class UserService {
  static async findById(id: string) {
    try {
      const user = await User.findById(id).select('-password').lean();
      if (!user) return null;
      // Get latest payment
      const latestPayment = await Payment.findOne({ user: user._id }).sort({ createdAt: -1 }).populate('plan');
      // Get latest top-up
      const latestTopUp = await TopUp.findOne({ user: user._id }).sort({ createdAt: -1 });
      // Compute extra fields
      return {
        ...user,
        paymentStatus: latestPayment ? latestPayment.status : 'N/A',
        subscriptionPlan: latestPayment && latestPayment.plan ? (latestPayment.plan as any).name : 'N/A',
        nextBilling: latestPayment && latestPayment.expiresAt ? latestPayment.expiresAt : 'N/A',
        lastRechargeTimestamp: latestTopUp ? latestTopUp.createdAt : 'N/A',
      };
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByEmail(email: string) {
    try {
      return await User.findOne({ email }).select('+password');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async find(query: Record<string, any>) {
    try {
      return await User.find(query).select('-password');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByPhoneAndRole(phone: string, role: string) {
    try {
      return await User.findOne({ phone, role }).select('+password');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByResetToken(token: string) {
    try {
      return await User.findOne({
        resetToken: token,
        resetTokenExpiry: { $gt: Date.now() },
      }).select('+password +resetToken +resetTokenExpiry');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async create(userData: Partial<IUser>) {
    return await User.create(userData);
  }

  static async update(id: string, data: Partial<IUser>) {
    try {
      return await User.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
      ).select('-password');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async delete(id: string) {
    try {
      return await User.findByIdAndDelete(id);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async deactivate(id: string) {
    try {
      return await User.findByIdAndUpdate(id, { active: false }, { new: true });
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async getAll(query: Record<string, any>) {
    try {
      const users = await User.find(query).select('-password').lean();
      // For each user, get latest payment/topup info
      const usersWithInfo = await Promise.all(users.map(async (user) => {
        const latestPayment = await Payment.findOne({ user: user._id }).sort({ createdAt: -1 }).populate('plan');
        const latestTopUp = await TopUp.findOne({ user: user._id }).sort({ createdAt: -1 });
        return {
          ...user,
          paymentStatus: latestPayment ? latestPayment.status : 'N/A',
          subscriptionPlan: latestPayment && latestPayment.plan ? (latestPayment.plan as any).name : 'N/A',
          nextBilling: latestPayment && latestPayment.expiresAt ? latestPayment.expiresAt : 'N/A',
          lastRechargeTimestamp: latestTopUp ? latestTopUp.createdAt : 'N/A',
        };
      }));
      return usersWithInfo;
    } catch (error) {
      console.log(error);
      return [];
    }
  }
} 
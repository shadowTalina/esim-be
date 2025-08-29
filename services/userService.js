const { User } = require('../models/User.js');
const { Payment } = require('../models/Payment.js');
const { TopUp } = require('../models/TopUp.js');

class UserService {
  static async findById(id) {
    try {
      const user = await User.findById(id).select('+refreshToken');
      if (!user) return null;
      return user;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByIdWithPassword(id) {
    try {
      const user = await User.findById(id).select('+password +refreshToken');
      if (!user) return null;
      return user;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByIdWithDetails(id) {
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
        subscriptionPlan: latestPayment && latestPayment.plan ? latestPayment.plan.name : 'N/A',
        nextBilling: latestPayment && latestPayment.expiresAt ? latestPayment.expiresAt : 'N/A',
        lastRechargeTimestamp: latestTopUp ? latestTopUp.createdAt : 'N/A',
      };
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByEmail(email) {
    try {
      return await User.findOne({ email }).select('+password +emailVerificationCode +emailVerificationExpiry +refreshToken');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findLatestUnverifiedByEmail(email) {
    try {
      return await User.findOne({ email, verified: false })
        .sort({ createdAt: -1 })
        .select('+emailVerificationCode +emailVerificationExpiry');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findForEmailVerification(email, verificationCode) {
    try {
      return await User.findOne({
        email,
        verified: false,
        emailVerificationCode: verificationCode,
        emailVerificationExpiry: { $gt: new Date() },
      }).select('+emailVerificationCode +emailVerificationExpiry');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async find(query) {
    try {
      return await User.findOne(query).select('-password');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByPhoneAndRole(phone) {
    try {
      // If phone is not provided, return null
      if (!phone) {
        return null;
      }
      return await User.findOne({ phone }).select('+password +refreshToken');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async findByResetToken(token) {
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

  static async findByVerificationCode(code) {
    try {
      return await User.findOne({
        emailVerificationCode: code,
        emailVerificationExpiry: { $gt: new Date() },
      }).select('+emailVerificationCode +emailVerificationExpiry');
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async create(userData) {
    const data = { ...userData };
    if (data.phone === null || data.phone === undefined || data.phone === '') {
      delete data.phone;
    }
    return await User.create(data);
  }

  static async update(id, data) {
    try {
      // If fcmToken is being updated, we need to include it in the select
      const selectFields = '+refreshToken';
      if (data.fcmToken !== undefined) {
        return await User.findByIdAndUpdate(
          id,
          data,
          { new: true, runValidators: true }
        ).select('+refreshToken +fcmToken');
      }
      
      return await User.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
      ).select(selectFields);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async delete(id) {
    try {
      return await User.findByIdAndDelete(id);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async deactivate(id) {
    try {
      return await User.findByIdAndUpdate(id, { active: false }, { new: true });
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  static async getAll(query) {
    try {
      const users = await User.find(query).select('-password').lean();
      // For each user, get latest payment/topup info
      const usersWithInfo = await Promise.all(users.map(async (user) => {
        const latestPayment = await Payment.findOne({ user: user._id }).sort({ createdAt: -1 }).populate('plan');
        const latestTopUp = await TopUp.findOne({ user: user._id }).sort({ createdAt: -1 });
        return {
          ...user,
          paymentStatus: latestPayment ? latestPayment.status : 'N/A',
          subscriptionPlan: latestPayment && latestPayment.plan ? latestPayment.plan.name : 'N/A',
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

module.exports = { UserService }; 
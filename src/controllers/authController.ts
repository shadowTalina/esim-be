import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { UserService } from '../services/userService';
import crypto from 'crypto';
import { registerSchema, loginSchema } from '../validations/userValidation';
import { forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from '../validations/authValidation';
import { sendResetPasswordEmail } from '../utils/email';
import { IUser } from '../models/User';
import * as bcrypt from 'bcryptjs';

// Register new user
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { name, dob, password, role, country, phone } = req.body;

    const existingUser = await UserService.findByPhoneAndRole(phone, role);
    if (existingUser) {
      return next(new AppError('User already exists with this phone and role', 400));
    }

    // Create new user
    const user = await UserService.create({
      name,
      dob,
      country,
      password,
      role,
      phone,
    });
    if (!user) {
      return next(new AppError('Failed to create user', 500));
    }

    // Generate token
    const token = user.generateAuthToken();

    res.status(201).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          dob: user.dob,
          country: user.country,
          phone: user.phone,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { phone, password, role = 'user' } = req.body;

    if (!password) {
      return next(new AppError('Password is required', 400));
    }

    // Attempt to find user by role
    let user = await UserService.findByPhoneAndRole(phone, role) as IUser;

    // Fallback: try default 'user' role if not found
    if (!user && role !== 'user') {
      user = await UserService.findByPhoneAndRole(phone, 'user') as IUser;
    }

    // If still not found or missing password
    if (!user || !user.password) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Check if user is active
    if (!user.active) {
      return next(new AppError('User account is deactivated', 401));
    }

    // Generate JWT token
    const token = user.generateAuthToken();

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          dob: user.dob,
          country: user.country,
          phone: user.phone,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin Login
export const adminLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await UserService.findByEmail(email) as IUser;
    if (!user || !user.email) {
      return next(new AppError('You have not an account with this email. Please set the email in your profile.', 404));
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return next(new AppError('Invalid credentials', 401));
    }

    const token = user.generateAuthToken();

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          dob: user.dob,
          country: user.country,
          phone: user.phone,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
export const getCurrentUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserService.findById(req.user.id) as IUser;

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = forgotPasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { email } = req.body;

    // Get user by email
    const user = await UserService.findByEmail(email) as IUser;
    if (!user || !user.email) {
      return next(new AppError('You have not an account with this email. Please set the email in your profile.', 404));
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Save reset token to user
    await UserService.update(user._id.toString(), {
      resetToken,
      resetTokenExpiry,
    });

    // Send reset password email
    await sendResetPasswordEmail(user.email, resetToken);

    res.status(200).json({
      status: 'success',
      message: 'Password reset email sent',
    });
  } catch (error) {
    next(error);
  }
};

// Reset password
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = resetPasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { token, password } = req.body;

    // Find user by reset token
    const user = await UserService.findByResetToken(token) as IUser;

    // Check if token is expired
    if (!user.resetTokenExpiry || user.resetTokenExpiry < Date.now()) {
      return next(new AppError('Password reset token has expired', 400));
    }

    // Update password
    await UserService.update(user._id.toString(), {
      password,
      resetToken: undefined,
      resetTokenExpiry: undefined,
    });

    res.status(200).json({
      status: 'success',
      message: 'Password has been reset',
    });
  } catch (error) {
    next(error);
  }
};

// Change password
export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = changePasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { currentPassword, newPassword } = req.body;

    // Get user
    const user = await UserService.findById(req.user.id) as IUser;

    // Check if current password is correct
    const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordCorrect) {
      return next(new AppError('Current password is incorrect', 401));
    }

    // Update password
    await UserService.update(user._id.toString(), { password: newPassword });

    res.status(200).json({
      status: 'success',
      message: 'Password has been changed',
    });
  } catch (error) {
    next(error);
  }
};

const { AppError } = require('../middleware/errorHandler.js');
const { UserService } = require('../services/userService.js');
const crypto = require('crypto');
const { registerSchema, loginSchema } = require('../validations/userValidation.js');
const { 
  forgotPasswordSchema, 
  resetPasswordSchema, 
  changePasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  refreshTokenSchema,
  socialRegisterSchema,
  socialLoginSchema,
  socialSetPasswordSchema
} = require('../validations/authValidation.js');
const { sendResetPasswordEmail, sendVerificationEmail } = require('../utils/email.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { config } = require('../config.js');

// Generate verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Register new user
const register = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { email, phone, password } = req.body;

    // Check for existing user only if phone is provided
    if (phone) {
      const existingUser = await UserService.findByPhoneAndRole(phone);
      if (existingUser) {
        return next(new AppError('User already exists with this phone and role', 400));
      }
    }

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create new user
    const user = await UserService.create({
      email,
      phone,
      password,
      emailVerificationCode: verificationCode,
      emailVerificationExpiry: verificationExpiry,
    });
    if (!user) {
      return next(new AppError('Failed to create user', 500));
    }

    // Send verification email
    if (email) {
      try {
        await sendVerificationEmail(email, verificationCode);
      } catch (emailError) {
        console.error('Failed to send verification email:', emailError);
        // Don't fail registration if email fails
      }
    }

    // Generate tokens
    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    await UserService.update(user._id.toString(), { refreshToken });

    res.status(201).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name || null,
          age: user.age || null,
          email: user.email || null,
          phone: user.phone || null,
          role: user.role,
          verified: user.verified,
          isProfileCompleted: user.isProfileCompleted,
        },
        accessToken,
        refreshToken,
        message: email ? 'Registration successful. Please check your email for verification code.' : 'Registration successful.',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Social register (Google/Apple)
const socialRegister = async (req, res, next) => {
  try {
    const { error } = socialRegisterSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details?.[0]?.message || 'Invalid payload', 400));
    }

    const { email, is_google = false, is_apple = false } = req.body;

    // If user exists, treat as login
    const existing = await UserService.find({ email });
    if (existing) {
      // If existing but not marked as social, mark as social and verify
      const updated = await UserService.update(existing._id, {
        isGoogle: is_google || existing.isGoogle,
        isApple: is_apple || existing.isApple,
        verified: true,
      });
      const accessToken = updated.generateAuthToken();
      const refreshToken = updated.generateRefreshToken();
      await UserService.update(updated._id.toString(), { refreshToken });
      return res.status(200).json({
        status: 'success',
        data: {
          user: {
            _id: updated._id,
            name: updated.name || null,
            age: updated.age || null,
            email: updated.email || null,
            phone: updated.phone || null,
            role: updated.role,
            verified: true,
            isProfileCompleted: updated.isProfileCompleted,
            is_google: !!updated.isGoogle,
            is_apple: !!updated.isApple,
          },
          accessToken,
          refreshToken,
        },
      });
    }

    // Create social user without password, mark verified
    const user = await UserService.create({
      email,
      isGoogle: is_google,
      isApple: is_apple,
      verified: true,
    });

    if (!user) {
      return next(new AppError('Failed to create user', 500));
    }

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();
    await UserService.update(user._id.toString(), { refreshToken });

    res.status(201).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name || null,
          age: user.age || null,
          email: user.email || null,
          phone: user.phone || null,
          role: user.role,
          verified: true,
          isProfileCompleted: user.isProfileCompleted,
          is_google: !!user.isGoogle,
          is_apple: !!user.isApple,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Social login (Google/Apple)
const socialLogin = async (req, res, next) => {
  try {
    const { error } = socialLoginSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details?.[0]?.message || 'Invalid payload', 400));
    }

    const { email } = req.body;
    const user = await UserService.find({ email });
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();
    await UserService.update(user._id.toString(), { refreshToken });

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name || null,
          age: user.age || null,
          email: user.email || null,
          phone: user.phone || null,
          role: user.role,
          verified: user.verified,
          isProfileCompleted: user.isProfileCompleted,
          is_google: user.isGoogle,
          is_apple: user.isApple,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { phone, email, password, role = 'user' } = req.body;

    if (!password) {
      return next(new AppError('Password is required', 400));
    }

    if (!phone && !email) {
      return next(new AppError('Phone number or email is required for login', 400));
    }

    let user;

    // Try to find user by phone if provided
    if (phone) {
      user = await UserService.findByPhoneAndRole(phone, role);
      
      // Fallback: try default 'user' role if not found
      if (!user && role !== 'user') {
        user = await UserService.findByPhoneAndRole(phone, 'user');
      }
    }

    // If not found by phone, try by email
    if (!user && email) {
      user = await UserService.findByEmail(email);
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

    // Generate tokens
    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    const updatedUser = await UserService.update(user._id.toString(), { refreshToken });

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          name: user.name || null,
          age: user.age || null,
          email: user.email || null,
          phone: user.phone || null,
          is_google:user.isGoogle,
          is_apple:user.isApple,
          role: user.role,
          verified: user.verified,
          isProfileCompleted: user.isProfileCompleted,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Verify email
const verifyEmail = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = verifyEmailSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { email, verificationCode } = req.body;

    // Find the latest unverified record with matching code and non-expired
    const user = await UserService.findForEmailVerification(email, verificationCode);
    if (!user) {
      return next(new AppError('Invalid or expired verification code', 400));
    }

    // Update user as verified and clear verification fields
    await UserService.update(user._id.toString(), {
      verified: true,
      emailVerificationCode: undefined,
      emailVerificationExpiry: undefined,
    });

    res.status(200).json({
      status: 'success',
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Resend verification code
const resendVerificationCode = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = resendVerificationSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { email } = req.body;

    // Target latest unverified account for resend
    const user = await UserService.findLatestUnverifiedByEmail(email);
    if (!user) {
      return next(new AppError('No pending verification for this email', 400));
    }

    // Generate new verification code
    const verificationCode = generateVerificationCode();
    const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user with new verification code
    await UserService.update(user._id.toString(), {
      emailVerificationCode: verificationCode,
      emailVerificationExpiry: verificationExpiry,
    });

    // Send new verification email
    try {
      await sendVerificationEmail(email, verificationCode);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      return next(new AppError('Failed to send verification email', 500));
    }

    res.status(200).json({
      status: 'success',
      message: 'Verification code sent successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Refresh token
const refreshToken = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = refreshTokenSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { refreshToken } = req.body;

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    } catch (jwtError) {
      return next(new AppError('Invalid or expired refresh token', 401));
    }
    
    // Find user with refresh token
    const user = await UserService.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return next(new AppError('Invalid refresh token', 401));
    }

    // Check if user is active
    if (!user.active) {
      return next(new AppError('User account is deactivated', 401));
    }

    // Generate new tokens
    const newAccessToken = user.generateAuthToken();
    const newRefreshToken = user.generateRefreshToken();

    // Update refresh token in database
    await UserService.update(user._id.toString(), { refreshToken: newRefreshToken });

    res.status(200).json({
      status: 'success',
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired refresh token', 401));
    }
    next(error);
  }
};

// Logout
const logout = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Clear refresh token
    await UserService.update(userId, { refreshToken: undefined });

    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Admin Login
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await UserService.findByEmail(email);
    if (!user || !user.email) {
      return next(new AppError('You have not an account with this email. Please set the email in your profile.', 404));
    }

    // Check if user is admin
    if (user.role !== 'admin') {
      return next(new AppError('Access denied. Admin privileges required.', 403));
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return next(new AppError('Invalid credentials', 401));
    }

    const accessToken = user.generateAuthToken();
    const refreshToken = user.generateRefreshToken();

    // Save refresh token to user
    await UserService.update(user._id.toString(), { refreshToken });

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
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await UserService.findByIdWithDetails(req.user.id);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password
const forgotPassword = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = forgotPasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { email } = req.body;

    // Get user by email
    const user = await UserService.findByEmail(email);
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
const resetPassword = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = resetPasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { token, password } = req.body;

    // Find user by reset token
    const user = await UserService.findByResetToken(token);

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
const changePassword = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = changePasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password selected
    const user = await UserService.findByIdWithPassword(req.user.id);
    if (!user || !user.password) {
      return next(new AppError('User not found', 404));
    }

    // Check if current password is correct
    const isPasswordCorrect = await bcrypt.compare(String(currentPassword), String(user.password));
    if (!isPasswordCorrect) {
      return next(new AppError('Current password is incorrect', 401));
    }

    // Update password using save() to trigger pre-save hashing
    user.password = String(newPassword);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password has been changed',
    });
  } catch (error) {
    next(error);
  }
};

// Social set password (allow social user to set password to use normal login)
const socialSetPassword = async (req, res, next) => {
  try {
    const { error } = socialSetPasswordSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details?.[0]?.message || 'Invalid payload', 400));
    }

    const { newPassword } = req.body;

    // Get user with password and social flags
    const user = await UserService.findByIdWithPassword(req.user.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Update password and allow standard login
    user.password = String(newPassword);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password set successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  adminLogin,
  verifyEmail,
  resendVerificationCode,
  refreshToken,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  changePassword,
  socialRegister,
  socialLogin,
  socialSetPassword
}; 
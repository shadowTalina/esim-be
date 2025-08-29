const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { config } = require('../config');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
  
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    age:{
      type:Number,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },
    isGoogle: {
      type: Boolean,
      default: false,
      select: true,
    },
    isApple: {
      type: Boolean,
      default: false,
      select: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    active: {
      type: Boolean,
      default: true,
    },
    verified:{
      type:Boolean,
      default:false
    },
    isProfileCompleted: {
      type: Boolean,
      default: false,
    },
    fcmToken: {
      type: String,
      trim: true,
      select: false,
    },
    emailVerificationCode: {
      type: String,
      select: false,
    },
    emailVerificationExpiry: {
      type: Date,
      select: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    resetToken: {
      type: String,
      select: false,
    },
    resetTokenExpiry: {
      type: Date,
      select: false,
    }
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Make password required only when not social account
userSchema.path('password').required(function requiredPassword() {
  return !this.isGoogle && !this.isApple;
});

// Generate JWT token
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, name: this.name, email: this.email , phone: this.phone },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
};

// Generate refresh token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { id: this._id },
    config.jwtRefreshSecret,
    { expiresIn: '30d' }
  );
};

// Create indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ resetToken: 1 });
userSchema.index({ emailVerificationCode: 1 });
// Enforce phone uniqueness only when phone exists (documents without phone are not indexed)
userSchema.index({ phone: 1 }, { unique: true, sparse: true });

const User = mongoose.model('User', userSchema);

module.exports = { User }; 
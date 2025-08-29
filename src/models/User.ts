import mongoose, { Document, Schema } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  dob: Date;
  country: string;
  email?: string;
  phone: string;
  operator: 'Orange' | 'Ooredoo' | 'TunisieTelecom';
  password: string;
  role: 'user' | 'admin';
  active: boolean;
  resetToken?: string;
  resetTokenExpiry?: number;
  createdAt: Date;
  updatedAt: Date;
  generateAuthToken(): string;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
    },
    dob: {
      type: Date,
      required: [true, 'Please provide your date of birth'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide your phone number'],
      unique: true,
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Please provide your country'],
    },
    operator: {
      type: String,
      // enum: ['Orange', 'Ooredoo', 'TunisieTelecom'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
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
    resetToken: {
      type: String,
      select: false,
    },
    resetTokenExpiry: {
      type: Number,
      select: false,
    },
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

// Generate JWT token
userSchema.methods.generateAuthToken = function (): string {
  return jwt.sign(
    { id: this._id, role: this.role, name: this.name, email: this.email },
    config.jwtSecret,
    { expiresIn: '30d' }
  );
};

// Create indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ resetToken: 1 });

export const User = mongoose.model<IUser>('User', userSchema); 
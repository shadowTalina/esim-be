import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { UserService } from '../services/userService';
import { updateUserSchema } from '../validations/userValidation';

// Get current user
export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserService.findById(req.user.id);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Update current user
export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = updateUserSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    // Don't allow password updates through this route
    if (req.body?.password) {
      return next(new AppError('This route is not for password updates', 400));
    }

    if (req.body?.email) {
      const user = await UserService.find({ email: req.body.email, _id: { $ne: req.user.id } });
      if (user) {
        return next(new AppError('This email is already in use', 400));
      }
    }

    const user = await UserService.update(req.user.id, req.body);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Get all users (admin only)
export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, active } = req.query;
    const query: Record<string, any> = {};
    if (role) {
      query.role = role;
    }
    if (active) {
      query.active = active;
    }
    const users = await UserService.getAll(query);

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID (admin only)
export const getUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await UserService.findById(req.params.id);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Update user (admin only)
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = updateUserSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const user = await UserService.update(req.params.id, req.body);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Create user (admin only)
// export const createUser = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const user = await UserService.create(req.body);
//     res.status(201).json({
//       status: 'success',
//       data: user,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// Delete user (admin only)
// export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     await UserService.delete(req.params.id);
//     res.status(204).json({ status: 'success', data: null });
//   } catch (error) {
//     next(error);
//   }
// };

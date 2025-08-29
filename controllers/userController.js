const { AppError } = require('../middleware/errorHandler.js');
const { UserService } = require('../services/userService.js');
const { updateUserSchema } = require('../validations/userValidation.js');

// Delete current user
const deleteMyself = async (req, res, next) => {
  try {
    const deleted = await UserService.delete(req.user.id);
    if (!deleted) {
      return next(new AppError('User not found', 404));
    }

    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get current user
const getMe = async (req, res, next) => {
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
const updateMe = async (req, res, next) => {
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

    if (req.body?.phone) {
      const user = await UserService.find({ phone: req.body.phone, _id: { $ne: req.user.id } });
      if (user) {
        return next(new AppError('This phone number is already in use', 400));
      }
    }

    // Set isProfileCompleted to true when profile is updated (except when only fcmToken is being updated)
    const updateData = {
      ...req.body,
    };
    
    // Only set isProfileCompleted to true if other profile fields are being updated
    const hasProfileFields = req.body.name || req.body.age || req.body.email || req.body.phone;
    if (hasProfileFields) {
      updateData.isProfileCompleted = true;
    }

    const user = await UserService.update(req.user.id, updateData);

    res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const { role, active } = req.query;
    const query = {};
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
const getUser = async (req, res, next) => {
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
const updateUser = async (req, res, next) => {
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
// const createUser = async (req, res, next) => {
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
// const deleteUser = async (req, res, next) => {
//   try {
//     await UserService.delete(req.params.id);
//     res.status(204).json({ status: 'success', data: null });
//   } catch (error) {
//     next(error);
//   }
// };

module.exports = {
  getMe,
  updateMe,
  getAllUsers,
  getUser,
  updateUser,
  deleteMyself
}; 
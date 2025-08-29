const jwt = require('jsonwebtoken');
const { UserService } = require('../services/userService.js');
const { AppError } = require('./errorHandler.js');
const { config } = require('../config.js');

// Protect routes
const protect = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new AppError('Not authorized to access this route', 401));
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Get user from token using UserService
    const user = await UserService.findById(decoded.id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Check if user is active
    // if (!user?.active) {
    //   return next(new AppError('User account is deactivated', 401));
    // }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    return next(new AppError('Not authorized to access this route', 401));
  }
};

// Restrict to roles
const restrictTo = (...roles) => {
 

  return (req, res, next) => {
      console.log(req.user.role);
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};

module.exports = { protect, restrictTo }; 
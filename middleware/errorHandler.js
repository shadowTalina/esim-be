// import { logger } from '../utils/logger';

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (
  err,
  req,
  res,
  next
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  // Handle Stripe errors explicitly to surface their messages
  const isStripeError =
    typeof err?.type === 'string' && err.type.startsWith('Stripe') ||
    typeof err?.rawType === 'string' ||
    typeof err?.raw?.type === 'string' ||
    typeof err?.code === 'string' && typeof err?.message === 'string';

  if (isStripeError) {
    const statusCode = err?.raw?.statusCode || err?.statusCode || 400;
    const message = err?.raw?.message || err?.message || 'Stripe request failed';
    const status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    return res.status(statusCode).json({ status, message });
  }

  // Log error
  // logger.error('Error:', err);
  console.error('Error:', err);

  // Send generic error response
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong',
  });
};

// Handle 404 errors
const notFoundHandler = (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`,
  });
};

module.exports = { AppError, errorHandler, notFoundHandler }; 
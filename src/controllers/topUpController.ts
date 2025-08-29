import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { TopUpService } from '../services/topUpService';
import { updateTopUpStatusSchema } from '../validations/topUpValidation';
import { Types } from 'mongoose';
import { getTransactionDetails } from '../utils/zendit';

// Get all top-ups for a user
export const getUserTopUps = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const topUps = await TopUpService.getUserTopUps(req.user.id);

    for (const topUp of topUps) {
      const transaction = await getTransactionDetails(topUp.transactionId);
      if (transaction) {
        (topUp as any).transactionDetails = transaction;
      }
    }

    res.status(200).json({
      status: 'success',
      data: topUps,
    });
  } catch (error) {
    next(error);
  }
};

// Get all top-ups (admin only)
export const getAllTopUps = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status = 'completed', user = null } = req.query;
    const topUps = await TopUpService.getAllTopUps({ status, ...(user && { user: new Types.ObjectId(user as string) }) });

    for (const topUp of topUps) {
      const transaction = await getTransactionDetails(topUp.transactionId);
      if (transaction) {
        (topUp as any).transactionDetails = transaction;
      }
    }

    res.status(200).json({
      status: 'success',
      data: topUps,
    });
  } catch (error) {
    next(error);
  }
};

// Update top-up status
export const updateTopUpStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const { error } = updateTopUpStatusSchema.validate(req.body);
    if (error) {
      return next(new AppError(error.details[0].message, 400));
    }

    const { status } = req.body;
    const topUp = await TopUpService.updateStatus(req.params.id, status);

    if (!topUp) {
      return next(new AppError('Top-up not found', 404));
    }

    const transaction = await getTransactionDetails(topUp.transactionId);
    if (transaction) {
      (topUp as any).transactionDetails = transaction;
    }

    res.status(200).json({
      status: 'success',
      data: topUp,
    });
  } catch (error) {
    next(error);
  }
};

// Get top-up details
export const getTopUpDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const topUp = await TopUpService.getTopUpById(req.params.id);

    if (!topUp) {
      return next(new AppError('Top-up not found', 404));
    }

    // Check if user has permission to view this top-up
    if (req.user.role !== 'admin' && topUp.user.toString() !== req.user.id.toString()) {
      return next(new AppError('Not authorized to view this top-up', 403));
    }

    const transaction = await getTransactionDetails(topUp.transactionId);
    if (transaction) {
      (topUp as any).transactionDetails = transaction;
    }

    res.status(200).json({
      status: 'success',
      data: topUp,
    });
  } catch (error) {
    next(error);
  }
}; 
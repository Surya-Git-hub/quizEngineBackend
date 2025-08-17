import { Request, Response, NextFunction } from 'express';
import * as attemptService from '../services/attempt.service';
import { IUser, UserRole } from '../models/user.model';
import { ApiError } from '../utils/ApiError';

export async function getUserQuizHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const loggedInUser = req.user as IUser;
    const targetUserId = req.params.userId;

    if (loggedInUser.role !== UserRole.ADMIN && loggedInUser._id.toString() !== targetUserId) {
      throw new ApiError(403, 'Forbidden: You can only view your own attempts.');
    }

    const attempts = await attemptService.getUserQuizHistory(targetUserId);
    res.status(200).json(attempts);
  } catch (error) {
    next(error);
  }
}

export async function getAttemptDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const loggedInUser = req.user as IUser;
    const { userId, attemptId } = req.params;

    if (loggedInUser.role !== UserRole.ADMIN && loggedInUser._id.toString() !== userId) {
      throw new ApiError(403, 'Forbidden: You cannot view this attempt.');
    }

    const attempt = await attemptService.getAttemptDetails(attemptId, userId);
    res.status(200).json(attempt);
  } catch (error) {
    next(error);
  }
}
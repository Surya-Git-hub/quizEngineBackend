import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { UserModel, IUser } from '../models/user.model';
import { ApiError } from '../utils/ApiError';

// Add user property to Express Request
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export const authGuard = async (req: Request, res: Response, next: NextFunction) => {
  // console.log('--- ENTERING AUTH GUARD ---');
  // console.log('Request Path:', req.path);
  // console.log('JWT Secret Used by Middleware:', config.jwtSecret);

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // console.log('Auth guard failed: No valid Authorization header.');
    return next(new ApiError(401, 'Unauthorized: No token provided'));
  }

  const token = authHeader.split(' ')[1];
  // console.log('Token received:', token);
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { sub: string };
    // console.log('Token successfully decoded:', decoded);
    const user = await UserModel.findById(decoded.sub);
    if (!user) {
      // console.log('Auth guard failed: User not found in DB for sub:', decoded.sub);
      return next(new ApiError(401, 'Unauthorized: User not found'));
    }
    req.user = user;
    next();
  } catch (error) {
    // const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    // console.log('Auth guard failed: jwt.verify threw an error:', error);
    return next(new ApiError(401, 'Unauthorized: Invalid token'));
  }
};
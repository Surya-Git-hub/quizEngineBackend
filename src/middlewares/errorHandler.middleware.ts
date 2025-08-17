import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  // Log unexpected errors for debugging
  console.error('UNEXPECTED_ERROR:', err); 
  
  return res.status(500).json({
    message: 'An unexpected internal server error occurred.',
  });
};
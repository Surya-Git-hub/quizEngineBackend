import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate as classValidate, ValidationError } from 'class-validator';
import { ApiError } from '../utils/ApiError';

export const validate = (dtoClass: any) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dtoInstance = plainToInstance(dtoClass, req.body);
    const errors: ValidationError[] = await classValidate(dtoInstance, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      const errorMessages = errors.map(error => 
        Object.values(error.constraints || {}).join(', ')
      );
      return next(new ApiError(400, `Validation failed: ${errorMessages.join('; ')}`));
    } else {
      req.body = dtoInstance; // Use sanitized DTO instance
      next();
    }
  };
};
import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';

export async function registerUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.register(req.body);
    // Exclude password from the response
    const { password, ...userResponse } = user.toObject();
    res.status(201).json(userResponse);
  } catch (error) {
    next(error);
  }
}

export async function loginUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const { token, user } = await authService.login(email, password);
    res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    // req.user is attached by the authGuard middleware
    res.status(200).json(req.user);
  } catch (error) {
    next(error);
  }
}
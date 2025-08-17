import jwt from 'jsonwebtoken';
import { UserModel, IUser, UserRole } from '../models/user.model';
import { Types } from 'mongoose';
import { CreateUserDto } from '../dtos/user.dto';
import { ApiError } from '../utils/ApiError';
import config from '../config';

type UserResponseType = {
  _id: Types.ObjectId;
  email: string;
  role: UserRole;
};

export async function register(userData: CreateUserDto): Promise<IUser> {
  const existingUser = await UserModel.findOne({ email: userData.email });
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists.');
  }

  const userRole =
  userData.adminSecret && userData.adminSecret === config.adminSecret
    ? UserRole.ADMIN
    : UserRole.USER;

if (userRole === UserRole.ADMIN) {
  // console.log(`Admin registration successful for: ${userData.email}`);
}

const user = new UserModel({
  email: userData.email,
  password: userData.password,
  role: userRole,
});

  await user.save();
  return user;
}

export async function login(
  email: string,
  password: string
): Promise<{ token: string; user: UserResponseType }> {
  const user = await UserModel.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = jwt.sign({ sub: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: '1d',
  });

  // Create a plain object for the response
  const userResponse: UserResponseType = {
    _id: user._id,
    email: user.email,
    role: user.role,
  };

  return { token, user: userResponse };
}
import { User } from '../models/User.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiHelpers.js';
import { getCookieOptions, signToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new ApiError(409, 'An account with this email already exists.'));
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: 'user',
  });

  const token = signToken({ id: user._id, role: user.role });
  res.cookie('autoverse_token', token, getCookieOptions());

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    return next(new ApiError(401, 'Invalid email or password.'));
  }

  if (!user.isActive) {
    return next(new ApiError(403, 'Your account has been deactivated. Please contact support.'));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new ApiError(401, 'Invalid email or password.'));
  }

  const token = signToken({ id: user._id, role: user.role });
  res.cookie('autoverse_token', token, getCookieOptions());

  return sendSuccess(res, {
    message: 'Signed in successfully.',
    data: { user: user.toJSON(), token },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('autoverse_token', {
    ...getCookieOptions(),
    maxAge: 0,
  });

  return sendSuccess(res, {
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Current user fetched.',
    data: { user: req.user },
  });
});

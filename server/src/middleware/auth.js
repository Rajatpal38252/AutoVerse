import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { ApiError, asyncHandler } from '../utils/apiHelpers.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.autoverse_token) {
    return req.cookies.autoverse_token;
  }
  return null;
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please sign in.'));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    return next(new ApiError(401, 'Invalid or expired authentication token.'));
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new ApiError(401, 'The account associated with this token no longer exists.'));
  }

  if (!user.isActive) {
    return next(new ApiError(403, 'Your account has been deactivated. Please contact support.'));
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token and continue as guest
  }
  next();
});

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };
}

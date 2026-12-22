import { validationResult } from 'express-validator';
import { ApiError } from '../utils/apiHelpers.js';

export function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(new ApiError(400, 'Validation failed', formatted));
  }
  return next();
}

import { body } from 'express-validator';

export const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain at least one letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
];

export const loginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('avatar')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Avatar URL is too long'),
  body('preferences.theme')
    .optional()
    .isIn(['dark', 'light'])
    .withMessage('Theme must be dark or light'),
  body('preferences.budgetMax')
    .optional()
    .isNumeric()
    .withMessage('Budget must be a number'),
  body('preferences.preferredFuelTypes')
    .optional()
    .isArray()
    .withMessage('Preferred fuel types must be an array'),
  body('preferences.preferredBodyTypes')
    .optional()
    .isArray()
    .withMessage('Preferred body types must be an array'),
];

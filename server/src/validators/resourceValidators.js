import { body } from 'express-validator';
import { BODY_TYPES, FUEL_TYPES, TRANSMISSIONS } from '../models/Vehicle.js';

export const brandValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Brand name must be between 2 and 60 characters'),
  body('country')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Country is required'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('logo').optional().trim(),
  body('foundedYear')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1850, max: new Date().getFullYear() + 1 })
    .withMessage('Founded year is invalid'),
  body('website').optional().trim(),
];

export const vehicleValidator = [
  body('brandId').isMongoId().withMessage('Valid brandId is required'),
  body('model')
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage('Model name is required'),
  body('variant')
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage('Variant is required'),
  body('year')
    .isInt({ min: 1990, max: new Date().getFullYear() + 2 })
    .withMessage('Valid model year is required'),
  body('price')
    .isFloat({ min: 100000 })
    .withMessage('Price must be at least 100,000 INR'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('bodyType').isIn(BODY_TYPES).withMessage(`Body type must be one of: ${BODY_TYPES.join(', ')}`),
  body('fuelType').isIn(FUEL_TYPES).withMessage(`Fuel type must be one of: ${FUEL_TYPES.join(', ')}`),
  body('specifications.horsepower')
    .isFloat({ min: 1 })
    .withMessage('Horsepower must be a positive number'),
  body('specifications.torqueNm')
    .isFloat({ min: 1 })
    .withMessage('Torque must be a positive number'),
  body('specifications.transmission')
    .isIn(TRANSMISSIONS)
    .withMessage(`Transmission must be one of: ${TRANSMISSIONS.join(', ')}`),
  body('specifications.seatingCapacity')
    .isInt({ min: 2, max: 9 })
    .withMessage('Seating capacity must be between 2 and 9'),
  body('featured').optional().isBoolean(),
];

export const reviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('comment')
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage('Comment must be between 10 and 1500 characters'),
];

export const comparisonValidator = [
  body('vehicleIds')
    .isArray({ min: 2, max: 3 })
    .withMessage('Select 2 or 3 vehicles to compare'),
  body('vehicleIds.*').isMongoId().withMessage('Invalid vehicle ID in comparison'),
  body('label').optional().trim().isLength({ max: 120 }),
];

export const contactValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('subject')
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('Subject must be between 3 and 150 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

export const recommendationValidator = [
  body('budgetMax').optional({ nullable: true }).isFloat({ min: 100000 }),
  body('budgetMin').optional({ nullable: true }).isFloat({ min: 0 }),
  body('bodyTypes').optional().isArray(),
  body('fuelTypes').optional().isArray(),
  body('minSeats').optional({ nullable: true }).isInt({ min: 2, max: 9 }),
  body('drivingStyle')
    .optional()
    .isIn(['city', 'highway', 'performance', 'family', 'offroad', 'mixed']),
  body('priorities').optional().isArray(),
];

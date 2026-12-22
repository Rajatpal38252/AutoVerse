import { Router } from 'express';
import {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicles,
  getVehicleStatsSummary,
  updateVehicle,
} from '../controllers/vehicleController.js';
import { createReview, getVehicleReviews } from '../controllers/reviewController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { reviewValidator, vehicleValidator } from '../validators/resourceValidators.js';

const router = Router();

router.get('/summary', getVehicleStatsSummary);
router.get('/', getVehicles);
router.get('/:id', getVehicleById);
router.get('/:id/reviews', optionalAuth, getVehicleReviews);
router.post('/:id/reviews', protect, reviewValidator, validateRequest, createReview);

router.post('/', protect, authorize('admin'), vehicleValidator, validateRequest, createVehicle);
router.patch('/:id', protect, authorize('admin'), vehicleValidator, validateRequest, updateVehicle);
router.delete('/:id', protect, authorize('admin'), deleteVehicle);

export default router;

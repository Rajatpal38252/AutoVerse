import { Router } from 'express';
import {
  createComparison,
  deleteComparison,
  getComparisons,
} from '../controllers/comparisonController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { comparisonValidator } from '../validators/resourceValidators.js';

const router = Router();

router.use(protect);
router.get('/', getComparisons);
router.post('/', comparisonValidator, validateRequest, createComparison);
router.delete('/:id', deleteComparison);

export default router;

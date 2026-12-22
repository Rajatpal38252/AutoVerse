import { Router } from 'express';
import {
  createBrand,
  deleteBrand,
  getBrandById,
  getBrands,
  updateBrand,
} from '../controllers/brandController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { brandValidator } from '../validators/resourceValidators.js';

const router = Router();

router.get('/', getBrands);
router.get('/:id', getBrandById);
router.post('/', protect, authorize('admin'), brandValidator, validateRequest, createBrand);
router.patch('/:id', protect, authorize('admin'), brandValidator, validateRequest, updateBrand);
router.delete('/:id', protect, authorize('admin'), deleteBrand);

export default router;

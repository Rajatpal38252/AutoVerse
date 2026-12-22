import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { updateProfileValidator } from '../validators/authValidators.js';

const router = Router();

router.use(protect);
router.get('/me', getProfile);
router.patch('/me', updateProfileValidator, validateRequest, updateProfile);

export default router;

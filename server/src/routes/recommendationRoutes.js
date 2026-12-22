import { Router } from 'express';
import { getRecommendations } from '../controllers/recommendationController.js';
import { validateRequest } from '../middleware/validate.js';
import { recommendationValidator } from '../validators/resourceValidators.js';

const router = Router();

router.post('/', recommendationValidator, validateRequest, getRecommendations);

export default router;

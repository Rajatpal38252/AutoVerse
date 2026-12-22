import { Router } from 'express';
import { deleteReview, getMyReviews, updateReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { reviewValidator } from '../validators/resourceValidators.js';

const router = Router();

router.use(protect);
router.get('/mine', getMyReviews);
router.patch('/:id', reviewValidator, validateRequest, updateReview);
router.delete('/:id', deleteReview);

export default router;

import { Router } from 'express';
import {
  getAdminReviews,
  getAdminStats,
  getAdminUsers,
  getContactMessages,
  moderateReview,
  updateAdminUser,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.patch('/users/:id', updateAdminUser);
router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id', moderateReview);
router.get('/messages', getContactMessages);

export default router;

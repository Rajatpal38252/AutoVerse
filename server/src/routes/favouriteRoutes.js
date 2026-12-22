import { Router } from 'express';
import {
  addFavourite,
  getFavourites,
  removeFavourite,
} from '../controllers/favouriteController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/', getFavourites);
router.post('/', addFavourite);
router.delete('/:vehicleId', removeFavourite);

export default router;

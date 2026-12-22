import { Router } from 'express';
import { submitContactMessage } from '../controllers/contactController.js';
import { validateRequest } from '../middleware/validate.js';
import { contactValidator } from '../validators/resourceValidators.js';

const router = Router();

router.post('/', contactValidator, validateRequest, submitContactMessage);

export default router;

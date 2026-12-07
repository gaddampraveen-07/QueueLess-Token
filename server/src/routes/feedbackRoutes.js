import express from 'express';
import { submitFeedback, getBusinessFeedback } from '../controllers/feedbackController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('customer'), submitFeedback);
router.get('/', getBusinessFeedback);

export default router;

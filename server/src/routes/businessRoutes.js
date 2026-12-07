import express from 'express';
import {
  getBusinesses,
  getBusinessById,
  updateBusiness,
  setQueueStatus
} from '../controllers/businessController.js';
import { protect, authorize, tenantEnforce } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBusinesses);
router.get('/:id', getBusinessById);
router.put('/:id', protect, authorize('business_owner', 'admin'), updateBusiness);
router.put(
  '/:id/queue-status',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  tenantEnforce,
  setQueueStatus
);

export default router;

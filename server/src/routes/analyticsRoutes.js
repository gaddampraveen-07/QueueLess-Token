import express from 'express';
import {
  getBusinessAnalytics,
  getPlatformAnalytics
} from '../controllers/analyticsController.js';
import { protect, authorize, tenantEnforce } from '../middleware/auth.js';

const router = express.Router();

router.get(
  '/business',
  protect,
  authorize('business_owner', 'admin'),
  tenantEnforce,
  getBusinessAnalytics
);

router.get(
  '/platform',
  protect,
  authorize('admin'),
  getPlatformAnalytics
);

export default router;

import express from 'express';
import {
  getServices,
  createService,
  updateService,
  deleteService
} from '../controllers/serviceController.js';
import { protect, authorize, tenantEnforce } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getServices);
router.post(
  '/',
  protect,
  authorize('business_owner', 'admin'),
  tenantEnforce,
  createService
);
router.put(
  '/:id',
  protect,
  authorize('business_owner', 'admin'),
  tenantEnforce,
  updateService
);
router.delete(
  '/:id',
  protect,
  authorize('business_owner', 'admin'),
  tenantEnforce,
  deleteService
);

export default router;

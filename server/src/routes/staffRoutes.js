import express from 'express';
import { getStaff, addStaff, removeStaff } from '../controllers/staffController.js';
import { protect, authorize, tenantEnforce } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('business_owner', 'admin'));
router.use(tenantEnforce);

router.get('/', getStaff);
router.post('/', addStaff);
router.delete('/:id', removeStaff);

export default router;

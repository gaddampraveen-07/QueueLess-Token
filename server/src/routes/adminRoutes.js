import express from 'express';
import {
  getAllBusinesses,
  toggleBusinessStatus,
  getAllUsers,
  toggleUserStatus
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/businesses', getAllBusinesses);
router.put('/businesses/:id/status', toggleBusinessStatus);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);

export default router;

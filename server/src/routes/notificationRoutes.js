import express from 'express';
import {
  getUserNotifications,
  markAsRead,
  getEmailStatus,
  sendTestArrivalEmail
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getUserNotifications);
router.put('/mark-read', markAsRead);
router.get('/email-status', getEmailStatus);
router.post('/test-email', sendTestArrivalEmail);

export default router;

import express from 'express';
import {
  joinQueue,
  getCustomerTokens,
  getTokenDetails,
  getBusinessQueue,
  callNextToken,
  startServing,
  completeToken,
  skipToken,
  cancelToken
} from '../controllers/tokenController.js';
import { protect, authorize, tenantEnforce } from '../middleware/auth.js';

const router = express.Router();

// Customer routes
router.post('/join', protect, authorize('customer'), joinQueue);
router.get('/my-tokens', protect, authorize('customer'), getCustomerTokens);

// Business queue management (Owner / Staff)
router.get(
  '/business/queue',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  tenantEnforce,
  getBusinessQueue
);
router.post(
  '/call-next',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  tenantEnforce,
  callNextToken
);
router.put(
  '/:id/serving',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  startServing
);
router.put(
  '/:id/complete',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  completeToken
);
router.put(
  '/:id/skip',
  protect,
  authorize('business_owner', 'staff', 'admin'),
  skipToken
);

// Individual token tracking & cancellation (accessible by owner/staff/customer)
router.get('/:id', protect, getTokenDetails);
router.put('/:id/cancel', protect, cancelToken);

export default router;

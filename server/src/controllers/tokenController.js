import Token from '../models/Token.js';
import Business from '../models/Business.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import {
  emitQueueUpdate,
  emitTokenUpdate,
  emitUserNotification
} from '../sockets/socketHandler.js';
import {
  sendTokenArrivedEmail,
  sendTokenApproachingEmail,
  sendBusinessWelcomeEmail
} from '../services/emailService.js';

// Shared helper to create an in-app notification, optionally send customer email on token arrival/approach/welcome, and emit Socket.IO alert
const createAndDispatchTokenNotification = async ({
  userId,
  businessId,
  token,
  type,
  title,
  message
}) => {
  const [customer, business, service] = await Promise.all([
    User.findById(userId).select('name email notificationEmail emailNotificationsEnabled'),
    Business.findById(businessId).select('name address phone email'),
    token.serviceId ? Service.findById(token.serviceId).select('name') : null
  ]);

  const targetEmail = (
    customer?.notificationEmail ||
    customer?.email ||
    token.customerEmail ||
    ''
  ).trim();
  const businessName = business?.name || 'Service Business';
  let emailMeta = {
    emailStatus: 'NONE',
    emailSenderName: '',
    recipientEmail: '',
    emailSubject: '',
    emailMessageId: '',
    emailError: ''
  };

  if (type === 'TOKEN_CALLED' || type === 'TOKEN_APPROACHING' || type === 'WELCOME') {
    if (customer && customer.emailNotificationsEnabled === false) {
      emailMeta = {
        emailStatus: 'DISABLED',
        emailSenderName: businessName,
        recipientEmail: targetEmail,
        emailSubject: '',
        emailMessageId: '',
        emailError: 'Customer disabled email notifications in profile settings'
      };
    } else if (type === 'TOKEN_CALLED') {
      emailMeta = await sendTokenArrivedEmail({
        toEmail: targetEmail,
        customerName: customer?.name || token.customerName,
        businessName,
        businessEmail: business?.email || '',
        businessAddress: business?.address || '',
        businessPhone: business?.phone || '',
        serviceName: service?.name || 'Service',
        tokenNumber: token.tokenNumber
      });
    } else if (type === 'WELCOME') {
      emailMeta = await sendBusinessWelcomeEmail({
        toEmail: targetEmail,
        customerName: customer?.name || token.customerName,
        businessName,
        businessEmail: business?.email || '',
        businessAddress: business?.address || '',
        businessPhone: business?.phone || '',
        serviceName: service?.name || 'Service',
        tokenNumber: token.tokenNumber
      });
    } else {
      emailMeta = await sendTokenApproachingEmail({
        toEmail: targetEmail,
        customerName: customer?.name || token.customerName,
        businessName,
        businessEmail: business?.email || '',
        businessAddress: business?.address || '',
        serviceName: service?.name || 'Service',
        tokenNumber: token.tokenNumber
      });
    }
  }

  const notif = await Notification.create({
    userId,
    businessId,
    tokenId: token._id,
    type,
    title,
    message,
    emailStatus: emailMeta.emailStatus || 'NONE',
    emailSenderName: emailMeta.emailSenderName || '',
    emailPreviewUrl: emailMeta.emailPreviewUrl || '',
    recipientEmail: emailMeta.recipientEmail || '',
    emailSubject: emailMeta.emailSubject || '',
    emailMessageId: emailMeta.emailMessageId || '',
    emailError: emailMeta.emailError || ''
  });

  emitUserNotification(userId, notif);
  return { notif, emailMeta };
};

// Helper to calculate queue metrics
const calculateTokenWaitTime = async (business, service, sequenceNumber) => {
  // Count how many WAITING tokens have sequenceNumber < current sequenceNumber
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const waitingAhead = await Token.countDocuments({
    businessId: business._id,
    status: 'WAITING',
    sequenceNumber: { $lt: sequenceNumber },
    createdAt: { $gte: today }
  });

  const servingCount = await Token.countDocuments({
    businessId: business._id,
    status: 'SERVING',
    createdAt: { $gte: today }
  });

  const durationPerPerson = (service && service.estimatedDuration) || business.averageServiceDuration || 15;
  // If someone is currently serving, add estimated remaining time (half of standard duration)
  const remainingServingMinutes = servingCount > 0 ? Math.ceil(durationPerPerson / 2) : 0;
  const estimatedWaitMinutes = waitingAhead * durationPerPerson + remainingServingMinutes;

  return {
    waitingAhead,
    estimatedWaitMinutes,
    displayWaitTime: estimatedWaitMinutes <= 0 ? 'Less than 5 minutes' : `Approximately ${estimatedWaitMinutes} minutes`
  };
};

// @desc    Join Queue (Generate Digital Token)
// @route   POST /api/tokens/join
// @access  Private (Customer)
export const joinQueue = async (req, res) => {
  try {
    const { businessId, serviceId, notes } = req.body;
    const customerId = req.user._id;

    if (!businessId || !serviceId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both businessId and serviceId'
      });
    }

    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    if (business.isSuspended) {
      return res.status(403).json({
        success: false,
        message: 'This business is currently not accepting new tokens.'
      });
    }

    if (business.queueStatus === 'CLOSED') {
      return res.status(400).json({
        success: false,
        message: 'The queue for this business is currently closed.'
      });
    }

    if (business.queueStatus === 'PAUSED') {
      return res.status(400).json({
        success: false,
        message: 'The queue is temporarily paused by the business. Please try again in a few minutes.'
      });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Selected service is not available' });
    }

    // Check if customer already has an active WAITING or SERVING token for this business
    const existingActiveToken = await Token.findOne({
      businessId,
      customerId,
      status: { $in: ['WAITING', 'SERVING'] }
    }).populate('serviceId', 'name estimatedDuration price');

    if (existingActiveToken) {
      return res.status(400).json({
        success: false,
        message: `You already have an active token (${existingActiveToken.tokenNumber}) in this queue.`,
        existingToken: existingActiveToken
      });
    }

    // Check if this customer is visiting this business for the first time
    const priorVisitCount = await Token.countDocuments({
      businessId: business._id,
      customerId
    });

    // Generate unique token number for this business
    const tokenNumber = await business.generateNextTokenNumber();
    const sequenceNumber = business.dailyTokenCounter;

    const token = await Token.create({
      tokenNumber,
      sequenceNumber,
      businessId: business._id,
      serviceId: service._id,
      customerId,
      customerName: req.user.name,
      customerPhone: req.user.phone || '',
      customerEmail: (req.user.notificationEmail || req.user.email || '').trim().toLowerCase(),
      status: 'WAITING',
      notes: notes || ''
    });

    // Calculate queue position and wait time
    const waitInfo = await calculateTokenWaitTime(business, service, sequenceNumber);

    // Create in-app notification for the customer
    const notif = await Notification.create({
      userId: customerId,
      businessId: business._id,
      tokenId: token._id,
      type: 'TOKEN_GENERATED',
      title: `Token ${tokenNumber} Issued`,
      message: `You joined the queue at ${business.name} for ${service.name}. ${waitInfo.waitingAhead} people ahead. ${waitInfo.displayWaitTime}.`
    });

    // Notify customer via socket
    emitUserNotification(customerId, notif);

    // If new customer for this business, send welcome notification + email from business account name
    if (priorVisitCount === 0) {
      await createAndDispatchTokenNotification({
        userId: customerId,
        businessId: business._id,
        token,
        type: 'WELCOME',
        title: `Welcome to ${business.name}!`,
        message: `Thank you for joining ${business.name} for the first time. We'll email you when token ${tokenNumber} arrives.`
      });
    }

    // Broadcast queue update to business room
    emitQueueUpdate(business._id, {
      type: 'NEW_TOKEN_ADDED',
      businessId: business._id,
      tokenNumber: token.tokenNumber
    });

    res.status(201).json({
      success: true,
      message: `Token ${tokenNumber} generated successfully`,
      data: {
        ...token.toObject(),
        service,
        business: {
          id: business._id,
          name: business.name,
          address: business.address,
          category: business.category
        },
        queuePosition: waitInfo.waitingAhead + 1,
        waitingAhead: waitInfo.waitingAhead,
        estimatedWaitMinutes: waitInfo.estimatedWaitMinutes,
        displayWaitTime: waitInfo.displayWaitTime
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get current customer's tokens (Active and History)
// @route   GET /api/tokens/my-tokens
// @access  Private (Customer)
export const getCustomerTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ customerId: req.user._id })
      .populate('businessId', 'name category address phone queueStatus averageServiceDuration')
      .populate('serviceId', 'name estimatedDuration price')
      .sort('-createdAt');

    // Enrich active tokens with live position and wait time
    const enrichedTokens = await Promise.all(
      tokens.map(async (tok) => {
        const obj = tok.toObject();
        if (tok.status === 'WAITING' && tok.businessId) {
          const waitInfo = await calculateTokenWaitTime(
            tok.businessId,
            tok.serviceId,
            tok.sequenceNumber
          );
          obj.queuePosition = waitInfo.waitingAhead + 1;
          obj.waitingAhead = waitInfo.waitingAhead;
          obj.estimatedWaitMinutes = waitInfo.estimatedWaitMinutes;
          obj.displayWaitTime = waitInfo.displayWaitTime;
        }
        return obj;
      })
    );

    res.json({
      success: true,
      count: enrichedTokens.length,
      data: enrichedTokens
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single token details & live tracking info
// @route   GET /api/tokens/:id
// @access  Private
export const getTokenDetails = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id)
      .populate('businessId', 'name category address phone queueStatus averageServiceDuration operatingHours')
      .populate('serviceId', 'name estimatedDuration price category')
      .populate('assignedStaffId', 'name');

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Authorization check: customer who owns it, or staff/owner of that business, or admin
    const isOwnerOrStaff =
      req.user.businessId &&
      req.user.businessId.toString() === token.businessId._id.toString();
    const isCustomer = token.customerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwnerOrStaff && !isCustomer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not have permission to view this token'
      });
    }

    // Get current serving tokens for this business
    const servingTokens = await Token.find({
      businessId: token.businessId._id,
      status: 'SERVING'
    }).select('tokenNumber customerName serviceId servingStartedAt');

    let waitInfo = { waitingAhead: 0, estimatedWaitMinutes: 0, displayWaitTime: 'Not in waiting queue' };
    let queuePosition = 0;

    if (token.status === 'WAITING') {
      waitInfo = await calculateTokenWaitTime(token.businessId, token.serviceId, token.sequenceNumber);
      queuePosition = waitInfo.waitingAhead + 1;
    }

    res.json({
      success: true,
      data: {
        ...token.toObject(),
        queuePosition,
        waitingAhead: waitInfo.waitingAhead,
        estimatedWaitMinutes: waitInfo.estimatedWaitMinutes,
        displayWaitTime: waitInfo.displayWaitTime,
        currentlyServing: servingTokens
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get Business Queue for Dashboard (Owner / Staff)
// @route   GET /api/tokens/business/queue
// @access  Private (Owner / Staff / Admin)
export const getBusinessQueue = async (req, res) => {
  try {
    const businessId = req.businessId || req.query.businessId;

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: 'Business ID is required'
      });
    }

    const business = await Business.findById(businessId);
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Serving Tokens
    const serving = await Token.find({
      businessId,
      status: 'SERVING'
    })
      .populate('serviceId', 'name estimatedDuration price')
      .populate('assignedStaffId', 'name')
      .sort('servingStartedAt');

    // 2. Waiting Tokens (ordered by sequence number)
    const waiting = await Token.find({
      businessId,
      status: 'WAITING'
    })
      .populate('serviceId', 'name estimatedDuration price')
      .sort('sequenceNumber');

    // Add estimated wait time for each waiting token
    const waitingEnriched = waiting.map((tok, index) => {
      const waitMinutes = (index + 1) * (tok.serviceId?.estimatedDuration || business.averageServiceDuration || 15);
      return {
        ...tok.toObject(),
        position: index + 1,
        waitingAhead: index,
        estimatedWaitMinutes: waitMinutes
      };
    });

    // 3. Recently completed or updated tokens today (last 15)
    const recentHistory = await Token.find({
      businessId,
      status: { $in: ['COMPLETED', 'SKIPPED', 'CANCELLED'] },
      updatedAt: { $gte: today }
    })
      .populate('serviceId', 'name')
      .populate('assignedStaffId', 'name')
      .sort('-updatedAt')
      .limit(15);

    // 4. Metrics today
    const [completedToday, cancelledToday, skippedToday] = await Promise.all([
      Token.countDocuments({ businessId, status: 'COMPLETED', updatedAt: { $gte: today } }),
      Token.countDocuments({ businessId, status: 'CANCELLED', updatedAt: { $gte: today } }),
      Token.countDocuments({ businessId, status: 'SKIPPED', updatedAt: { $gte: today } })
    ]);

    res.json({
      success: true,
      data: {
        business: {
          id: business._id,
          name: business.name,
          queueStatus: business.queueStatus,
          averageServiceDuration: business.averageServiceDuration
        },
        serving,
        waiting: waitingEnriched,
        recentHistory,
        metrics: {
          waitingCount: waiting.length,
          servingCount: serving.length,
          completedToday,
          cancelledToday,
          skippedToday,
          totalTokensToday: waiting.length + serving.length + completedToday + cancelledToday + skippedToday
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Call Next Token in Queue
// @route   POST /api/tokens/call-next
// @access  Private (Staff / Owner / Admin)
export const callNextToken = async (req, res) => {
  try {
    const businessId = req.businessId || req.body.businessId;

    if (!businessId) {
      return res.status(400).json({ success: false, message: 'Business ID is required' });
    }

    // Find the earliest waiting token
    const nextToken = await Token.findOne({
      businessId,
      status: 'WAITING'
    }).sort('sequenceNumber');

    if (!nextToken) {
      return res.status(404).json({
        success: false,
        message: 'No waiting customers in the queue.'
      });
    }

    nextToken.status = 'SERVING';
    nextToken.calledAt = new Date();
    nextToken.servingStartedAt = new Date();
    nextToken.assignedStaffId = req.user._id;
    await nextToken.save();

    // Notify customer (in-app + Socket.IO + customer email) that their token has arrived
    const { emailMeta } = await createAndDispatchTokenNotification({
      userId: nextToken.customerId,
      businessId,
      token: nextToken,
      type: 'TOKEN_CALLED',
      title: `🔔 Token ${nextToken.tokenNumber} Has Arrived!`,
      message: `Your token ${nextToken.tokenNumber} has been called at the counter. Please proceed immediately.`
    });

    emitTokenUpdate(nextToken._id, {
      status: 'SERVING',
      tokenNumber: nextToken.tokenNumber,
      message: 'Your token has arrived and is now being served!',
      emailStatus: emailMeta.emailStatus
    });

    // Check if the next customer waiting should get an "approaching" notification + email
    const upcomingToken = await Token.findOne({
      businessId,
      status: 'WAITING'
    }).sort('sequenceNumber');

    if (upcomingToken) {
      await createAndDispatchTokenNotification({
        userId: upcomingToken.customerId,
        businessId,
        token: upcomingToken,
        type: 'TOKEN_APPROACHING',
        title: `Your Turn is Next (Token ${upcomingToken.tokenNumber})`,
        message: `You are next in line! Please stay close to the counter.`
      });
    }

    // Broadcast queue update to all watching
    emitQueueUpdate(businessId, {
      type: 'TOKEN_CALLED',
      businessId,
      tokenId: nextToken._id,
      tokenNumber: nextToken.tokenNumber
    });

    res.json({
      success: true,
      message: `Called token ${nextToken.tokenNumber}`,
      data: nextToken
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Mark token as SERVING
// @route   PUT /api/tokens/:id/serving
// @access  Private (Staff / Owner / Admin)
export const startServing = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      token.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    token.status = 'SERVING';
    token.servingStartedAt = new Date();
    token.assignedStaffId = req.user._id;
    await token.save();

    const { emailMeta } = await createAndDispatchTokenNotification({
      userId: token.customerId,
      businessId: token.businessId,
      token,
      type: 'TOKEN_CALLED',
      title: `🔔 Token ${token.tokenNumber} Has Arrived!`,
      message: `Service has started for token ${token.tokenNumber}. Please proceed to the counter.`
    });

    emitTokenUpdate(token._id, {
      status: 'SERVING',
      tokenNumber: token.tokenNumber,
      emailStatus: emailMeta.emailStatus
    });
    emitQueueUpdate(token.businessId, { type: 'TOKEN_SERVING', tokenId: token._id });

    res.json({ success: true, message: `Token ${token.tokenNumber} is now serving`, data: token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Mark token as COMPLETED
// @route   PUT /api/tokens/:id/complete
// @access  Private (Staff / Owner / Admin)
export const completeToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      token.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    token.status = 'COMPLETED';
    token.completedAt = new Date();
    await token.save();

    // Create notification inviting feedback
    const notif = await Notification.create({
      userId: token.customerId,
      businessId: token.businessId,
      tokenId: token._id,
      type: 'TOKEN_COMPLETED',
      title: `🎉 Service Completed!`,
      message: `Your service for token ${token.tokenNumber} is completed. Please rate your experience!`
    });

    emitUserNotification(token.customerId, notif);
    emitTokenUpdate(token._id, { status: 'COMPLETED', tokenNumber: token.tokenNumber });
    emitQueueUpdate(token.businessId, { type: 'TOKEN_COMPLETED', tokenId: token._id });

    res.json({
      success: true,
      message: `Token ${token.tokenNumber} marked as completed`,
      data: token
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Skip token
// @route   PUT /api/tokens/:id/skip
// @access  Private (Staff / Owner / Admin)
export const skipToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      token.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    token.status = 'SKIPPED';
    token.notes = req.body.notes || 'Customer was absent when called';
    await token.save();

    const notif = await Notification.create({
      userId: token.customerId,
      businessId: token.businessId,
      tokenId: token._id,
      type: 'TOKEN_SKIPPED',
      title: `Token ${token.tokenNumber} Skipped`,
      message: `Your token was marked skipped because you were not present. Please see the desk if you arrived.`
    });

    emitUserNotification(token.customerId, notif);
    emitTokenUpdate(token._id, { status: 'SKIPPED', tokenNumber: token.tokenNumber });
    emitQueueUpdate(token.businessId, { type: 'TOKEN_SKIPPED', tokenId: token._id });

    res.json({
      success: true,
      message: `Token ${token.tokenNumber} skipped`,
      data: token
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Cancel token (Customer or Staff/Owner)
// @route   PUT /api/tokens/:id/cancel
// @access  Private
export const cancelToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    const isCustomer = token.customerId.toString() === req.user._id.toString();
    const isOwnerOrStaff =
      req.user.businessId &&
      req.user.businessId.toString() === token.businessId.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isOwnerOrStaff && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You cannot cancel this token'
      });
    }

    if (['COMPLETED', 'CANCELLED'].includes(token.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a token that is already ${token.status.toLowerCase()}`
      });
    }

    token.status = 'CANCELLED';
    token.cancelledAt = new Date();
    token.cancellationReason = req.body.reason || (isCustomer ? 'Cancelled by customer' : 'Cancelled by staff');
    await token.save();

    // If cancelled by staff, notify customer
    if (!isCustomer) {
      const notif = await Notification.create({
        userId: token.customerId,
        businessId: token.businessId,
        tokenId: token._id,
        type: 'TOKEN_CANCELLED',
        title: `Token ${token.tokenNumber} Cancelled`,
        message: `Your token has been cancelled: ${token.cancellationReason}`
      });
      emitUserNotification(token.customerId, notif);
    }

    emitTokenUpdate(token._id, { status: 'CANCELLED', tokenNumber: token.tokenNumber });
    emitQueueUpdate(token.businessId, { type: 'TOKEN_CANCELLED', tokenId: token._id });

    res.json({
      success: true,
      message: `Token ${token.tokenNumber} cancelled successfully`,
      data: token
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Business from '../models/Business.js';
import {
  getEmailServiceStatus,
  sendTokenArrivedEmail,
  sendBusinessWelcomeEmail
} from '../services/emailService.js';
import { emitUserNotification } from '../sockets/socketHandler.js';

// @desc    Get current user notifications
// @route   GET /api/notifications
// @access  Private
export const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .populate('businessId', 'name')
      .populate('tokenId', 'tokenNumber status')
      .sort('-createdAt')
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false
    });

    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/notifications/mark-read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.body;

    if (notificationId) {
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId: req.user._id },
        { isRead: true }
      );
    } else {
      // Mark all user notifications as read
      await Notification.updateMany(
        { userId: req.user._id, isRead: false },
        { isRead: true }
      );
    }

    res.json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get email delivery configuration status (without exposing secrets)
// @route   GET /api/notifications/email-status
// @access  Private
export const getEmailStatus = async (req, res) => {
  try {
    const status = getEmailServiceStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Send a test token-arrival or business welcome email to the current user's configured email
// @route   POST /api/notifications/test-email
// @access  Private
export const sendTestArrivalEmail = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let business = null;
    if (req.body.businessId) {
      business = await Business.findById(req.body.businessId);
    } else if (user.businessId) {
      business = await Business.findById(user.businessId);
    } else {
      business = await Business.findOne({ isSuspended: false }).sort('createdAt');
    }

    const businessName = req.body.businessName || business?.name || 'Urban Groom Barbershop & Spa';
    const businessEmail = business?.email || '';
    const businessAddress = business?.address || '424 Fashion Avenue, Suite 102';
    const businessPhone = business?.phone || '+1 (555) 123-4000';
    const mailType = req.body.type === 'WELCOME' ? 'WELCOME' : 'TOKEN_CALLED';

    const toEmail = (req.body.email || user.notificationEmail || user.email || '').trim();

    const emailResult =
      mailType === 'WELCOME'
        ? await sendBusinessWelcomeEmail({
            toEmail,
            customerName: user.name,
            businessName,
            businessEmail,
            businessAddress,
            businessPhone,
            serviceName: 'Welcome & Account Verification',
            tokenNumber: 'WELCOME-01'
          })
        : await sendTokenArrivedEmail({
            toEmail,
            customerName: user.name,
            businessName,
            businessEmail,
            businessAddress,
            businessPhone,
            serviceName: 'Test Queue Notification',
            tokenNumber: 'TEST-01'
          });

    const notif = await Notification.create({
      userId: user._id,
      businessId: business?._id || null,
      type: mailType,
      title:
        mailType === 'WELCOME'
          ? `Welcome to ${businessName}!`
          : `🔔 Test Token TEST-01 Arrival (${businessName})`,
      message:
        mailType === 'WELCOME'
          ? `Welcome ${user.name}! Your test welcome message from ${businessName} was addressed to ${toEmail}.`
          : `Test arrival alert from ${businessName} addressed to ${toEmail}.`,
      emailStatus: emailResult.emailStatus || 'NONE',
      emailSenderName: emailResult.emailSenderName || businessName,
      emailPreviewUrl: emailResult.emailPreviewUrl || '',
      recipientEmail: emailResult.recipientEmail || toEmail,
      emailSubject: emailResult.emailSubject || '',
      emailMessageId: emailResult.emailMessageId || '',
      emailError: emailResult.emailError || ''
    });

    emitUserNotification(user._id, notif);

    if (!emailResult.sent) {
      return res.status(emailResult.emailStatus === 'NOT_CONFIGURED' ? 400 : 500).json({
        success: false,
        message: emailResult.emailError || 'Could not send email',
        data: emailResult,
        notification: notif
      });
    }

    const isSandbox = emailResult.emailStatus === 'ETHEREAL_PREVIEW';
    res.json({
      success: true,
      message: isSandbox
        ? `Test email from "${businessName}" sent via random Ethereal SMTP (${emailResult.senderAddress}) for ${toEmail}. Open preview URL to view.`
        : `Test email from "${businessName}" sent to ${toEmail}`,
      data: emailResult,
      notification: notif
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

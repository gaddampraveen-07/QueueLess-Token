import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      default: null
    },
    tokenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Token',
      default: null
    },
    type: {
      type: String,
      enum: [
        'WELCOME',
        'TOKEN_GENERATED',
        'QUEUE_UPDATE',
        'TOKEN_APPROACHING',
        'TOKEN_CALLED',
        'TOKEN_COMPLETED',
        'TOKEN_CANCELLED',
        'TOKEN_SKIPPED',
        'BUSINESS_ALERT'
      ],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    emailStatus: {
      type: String,
      enum: ['NONE', 'SENT', 'ETHEREAL_PREVIEW', 'NOT_CONFIGURED', 'FAILED', 'DISABLED'],
      default: 'NONE'
    },
    emailSenderName: {
      type: String,
      default: ''
    },
    emailPreviewUrl: {
      type: String,
      default: ''
    },
    recipientEmail: {
      type: String,
      default: ''
    },
    emailSubject: {
      type: String,
      default: ''
    },
    emailMessageId: {
      type: String,
      default: ''
    },
    emailError: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;

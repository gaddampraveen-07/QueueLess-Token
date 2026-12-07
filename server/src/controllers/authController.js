import crypto from 'crypto';
import User from '../models/User.js';
import Business from '../models/Business.js';
import Notification from '../models/Notification.js';
import { generateToken } from '../middleware/auth.js';
import {
  sendRegistrationWelcomeEmail,
  sendPasswordResetEmail
} from '../services/emailService.js';
import { emitUserNotification } from '../sockets/socketHandler.js';

// @desc    Register a Customer
// @route   POST /api/auth/register-customer
// @access  Public
export const registerCustomer = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'customer'
    });

    // Optional business context if registering via a specific business page
    let welcomeBusiness = null;
    if (req.body.businessId) {
      welcomeBusiness = await Business.findById(req.body.businessId).select('name email');
    }

    const emailMeta = await sendRegistrationWelcomeEmail({
      toEmail: user.email,
      userName: user.name,
      role: 'customer',
      businessName: welcomeBusiness?.name || '',
      businessEmail: welcomeBusiness?.email || ''
    });

    const welcomeNotif = await Notification.create({
      userId: user._id,
      businessId: welcomeBusiness?._id || null,
      type: 'WELCOME',
      title: welcomeBusiness ? `Welcome to ${welcomeBusiness.name}!` : 'Welcome to QueueLess!',
      message: `Hi ${user.name}, your account is registered. You will receive real-time and email notifications whenever your token arrives.`,
      emailStatus: emailMeta.emailStatus || 'NONE',
      emailSenderName: emailMeta.emailSenderName || '',
      emailPreviewUrl: emailMeta.emailPreviewUrl || '',
      recipientEmail: emailMeta.recipientEmail || '',
      emailSubject: emailMeta.emailSubject || '',
      emailMessageId: emailMeta.emailMessageId || '',
      emailError: emailMeta.emailError || ''
    });
    emitUserNotification(user._id, welcomeNotif);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        notificationEmail: user.notificationEmail || '',
        emailNotificationsEnabled: user.emailNotificationsEnabled !== false
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Register a Business Owner with Business Profile
// @route   POST /api/auth/register-business
// @access  Public
export const registerBusinessOwner = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      businessName,
      category,
      address,
      city,
      description,
      tokenPrefix
    } = req.body;

    if (!name || !email || !password || !businessName || !category || !address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required business owner and business details'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    // 1. Create Owner User
    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'business_owner'
    });

    // 2. Create Business Profile
    const business = await Business.create({
      name: businessName,
      category,
      address,
      city: city || 'Downtown',
      description: description || '',
      phone: phone || '',
      email: email,
      ownerId: user._id,
      tokenPrefix: tokenPrefix ? tokenPrefix.toUpperCase().slice(0, 3) : businessName.charAt(0).toUpperCase(),
      operatingHours: {
        open: '09:00',
        close: '18:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      }
    });

    // 3. Link business to user
    user.businessId = business._id;
    await user.save();

    const emailMeta = await sendRegistrationWelcomeEmail({
      toEmail: user.email,
      userName: user.name,
      role: 'business_owner',
      businessName: business.name,
      businessEmail: business.email
    });

    const welcomeNotif = await Notification.create({
      userId: user._id,
      businessId: business._id,
      type: 'WELCOME',
      title: `Welcome to QueueLess, ${business.name}!`,
      message: `Your business account "${business.name}" is active and ready to manage customer queues.`,
      emailStatus: emailMeta.emailStatus || 'NONE',
      emailSenderName: emailMeta.emailSenderName || '',
      emailPreviewUrl: emailMeta.emailPreviewUrl || '',
      recipientEmail: emailMeta.recipientEmail || '',
      emailSubject: emailMeta.emailSubject || '',
      emailMessageId: emailMeta.emailMessageId || '',
      emailError: emailMeta.emailError || ''
    });
    emitUserNotification(user._id, welcomeNotif);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessId: business._id
      },
      business
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Login User (Any role)
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    // Select password explicitly since it's hidden by default in schema
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // If business owner or staff, populate their business info
    let business = null;
    if (user.businessId) {
      business = await Business.findById(user.businessId);
      if (business && business.isSuspended && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Your business has been suspended by the platform administrator.'
        });
      }
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        notificationEmail: user.notificationEmail || '',
        emailNotificationsEnabled: user.emailNotificationsEnabled !== false,
        businessId: user.businessId
      },
      business
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get Current Logged in User
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    let business = null;

    if (user.businessId) {
      business = await Business.findById(user.businessId);
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        notificationEmail: user.notificationEmail || '',
        emailNotificationsEnabled: user.emailNotificationsEnabled !== false,
        businessId: user.businessId
      },
      business
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update User Profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, notificationEmail, emailNotificationsEnabled } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (notificationEmail !== undefined) user.notificationEmail = String(notificationEmail).trim().toLowerCase();
    if (emailNotificationsEnabled !== undefined) user.emailNotificationsEnabled = Boolean(emailNotificationsEnabled);

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        notificationEmail: user.notificationEmail || '',
        emailNotificationsEnabled: user.emailNotificationsEnabled !== false
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Request Password Reset Email (All Roles)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address'
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email address'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.'
      });
    }

    const { rawToken, resetCode } = user.createPasswordResetCredentials();
    await user.save({ validateBeforeSave: false });

    const clientBaseUrl = (
      process.env.CLIENT_URL ||
      req.headers.origin ||
      'http://localhost:5173'
    ).replace(/\/+$/, '');
    const resetUrl = `${clientBaseUrl}/reset-password/${rawToken}`;

    let businessName = '';
    if (user.businessId) {
      const business = await Business.findById(user.businessId).select('name');
      businessName = business?.name || '';
    }

    const emailResult = await sendPasswordResetEmail({
      toEmail: user.email,
      userName: user.name,
      resetUrl,
      resetCode,
      expiresInMinutes: 15,
      businessName
    });

    if (!emailResult.sent) {
      user.resetPasswordToken = null;
      user.resetPasswordOtpHash = null;
      user.resetPasswordExpire = null;
      user.resetPasswordAttempts = 0;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: emailResult.emailError || 'Failed to send password reset email'
      });
    }

    res.json({
      success: true,
      message: `Password reset link and 6-digit code sent to ${user.email}`,
      emailStatus: emailResult.emailStatus,
      previewUrl: emailResult.emailPreviewUrl || undefined
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Reset Password via Email Token or 6-Digit Code (All Roles)
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const { token, email, code, newPassword } = req.body;

    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    let user = null;

    if (token) {
      const hashedToken = crypto.createHash('sha256').update(String(token).trim()).digest('hex');
      user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: new Date() }
      }).select('+password +resetPasswordToken +resetPasswordOtpHash +resetPasswordExpire +resetPasswordAttempts');

      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Password reset link is invalid or has expired. Please request a new one.'
        });
      }
    } else if (email && code) {
      const normalizedEmail = String(email).trim().toLowerCase();
      user = await User.findOne({ email: normalizedEmail }).select(
        '+password +resetPasswordToken +resetPasswordOtpHash +resetPasswordExpire +resetPasswordAttempts'
      );

      if (
        !user ||
        !user.resetPasswordOtpHash ||
        !user.resetPasswordExpire ||
        user.resetPasswordExpire <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Verification code is invalid or has expired. Please request a new one.'
        });
      }

      if ((user.resetPasswordAttempts || 0) >= 5) {
        user.resetPasswordToken = null;
        user.resetPasswordOtpHash = null;
        user.resetPasswordExpire = null;
        user.resetPasswordAttempts = 0;
        await user.save({ validateBeforeSave: false });
        return res.status(400).json({
          success: false,
          message: 'Too many invalid attempts. Please request a new password reset email.'
        });
      }

      const hashedCode = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
      if (hashedCode !== user.resetPasswordOtpHash) {
        user.resetPasswordAttempts = (user.resetPasswordAttempts || 0) + 1;
        await user.save({ validateBeforeSave: false });
        return res.status(400).json({
          success: false,
          message: 'Incorrect verification code. Please check your email and try again.'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid reset token or email with 6-digit verification code'
      });
    }

    user.password = String(newPassword);
    user.resetPasswordToken = null;
    user.resetPasswordOtpHash = null;
    user.resetPasswordExpire = null;
    user.resetPasswordAttempts = 0;
    await user.save();

    res.json({
      success: true,
      message: 'Your password has been reset successfully. You can now sign in.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

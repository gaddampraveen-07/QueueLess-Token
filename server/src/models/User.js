import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        'Please provide a valid email'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    role: {
      type: String,
      enum: ['customer', 'business_owner', 'staff', 'admin'],
      default: 'customer'
    },
    phone: {
      type: String,
      trim: true
    },
    notificationEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    emailNotificationsEnabled: {
      type: Boolean,
      default: true
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    resetPasswordToken: {
      type: String,
      default: null,
      select: false
    },
    resetPasswordOtpHash: {
      type: String,
      default: null,
      select: false
    },
    resetPasswordExpire: {
      type: Date,
      default: null,
      select: false
    },
    resetPasswordAttempts: {
      type: Number,
      default: 0,
      select: false
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash both a URL reset token and a 6-digit verification code (15 min expiry)
userSchema.methods.createPasswordResetCredentials = function () {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const resetCode = crypto.randomInt(100000, 1000000).toString();

  this.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  this.resetPasswordOtpHash = crypto.createHash('sha256').update(resetCode).digest('hex');
  this.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  this.resetPasswordAttempts = 0;

  return { rawToken, resetCode };
};

const User = mongoose.model('User', userSchema);
export default User;

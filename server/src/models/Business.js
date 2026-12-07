import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a business name'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters']
    },
    category: {
      type: String,
      required: [true, 'Please select a business category'],
      enum: [
        'Salon & Barbershop',
        'Clinic & Healthcare',
        'Repair & Service Center',
        'Government & Public Services',
        'Banking & Financial',
        'Other'
      ]
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    address: {
      type: String,
      required: [true, 'Please provide a business address'],
      trim: true
    },
    city: {
      type: String,
      default: 'Downtown',
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    operatingHours: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      }
    },
    queueStatus: {
      type: String,
      enum: ['ACTIVE', 'PAUSED', 'CLOSED'],
      default: 'ACTIVE'
    },
    averageServiceDuration: {
      type: Number,
      default: 15, // in minutes
      min: [1, 'Average duration must be at least 1 minute']
    },
    tokenPrefix: {
      type: String,
      default: 'Q',
      uppercase: true,
      trim: true,
      maxlength: 4
    },
    dailyTokenCounter: {
      type: Number,
      default: 0
    },
    lastCounterReset: {
      type: Date,
      default: Date.now
    },
    isSuspended: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5
    },
    ratingCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Method to get next token number for this business (resets daily)
businessSchema.methods.generateNextTokenNumber = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastReset = new Date(this.lastCounterReset);
  lastReset.setHours(0, 0, 0, 0);

  if (today.getTime() > lastReset.getTime()) {
    this.dailyTokenCounter = 1;
    this.lastCounterReset = new Date();
  } else {
    this.dailyTokenCounter += 1;
  }

  await this.save();

  const formattedNum = String(this.dailyTokenCounter).padStart(3, '0');
  return `${this.tokenPrefix}-${formattedNum}`;
};

const Business = mongoose.model('Business', businessSchema);
export default Business;

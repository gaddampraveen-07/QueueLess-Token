import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Please provide a service name'],
      trim: true
    },
    category: {
      type: String,
      default: 'General',
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    estimatedDuration: {
      type: Number,
      required: [true, 'Please provide estimated duration in minutes'],
      min: [1, 'Duration must be at least 1 minute'],
      default: 15
    },
    price: {
      type: Number,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Service = mongoose.model('Service', serviceSchema);
export default Service;

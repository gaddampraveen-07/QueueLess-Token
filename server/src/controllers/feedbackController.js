import Feedback from '../models/Feedback.js';
import Token from '../models/Token.js';
import Business from '../models/Business.js';

// @desc    Submit customer feedback for completed token
// @route   POST /api/feedback
// @access  Private (Customer)
export const submitFeedback = async (req, res) => {
  try {
    const { tokenId, rating, comment } = req.body;
    const customerId = req.user._id;

    if (!tokenId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both tokenId and rating (1-5)'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const token = await Token.findById(tokenId).populate('serviceId', 'name');
    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found' });
    }

    // Security check: customer must be the one who owned the token
    if (token.customerId.toString() !== customerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only submit feedback for your own token'
      });
    }

    // Token must be completed
    if (token.status !== 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted for completed services'
      });
    }

    // Check if feedback already exists for this token
    const existingFeedback = await Feedback.findOne({ tokenId });
    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback has already been submitted for this token'
      });
    }

    const feedback = await Feedback.create({
      tokenId: token._id,
      businessId: token.businessId,
      customerId,
      customerName: req.user.name,
      rating: Number(rating),
      comment: comment || '',
      serviceName: token.serviceId ? token.serviceId.name : 'General Service'
    });

    // Update Business average rating
    const allFeedback = await Feedback.find({ businessId: token.businessId });
    const avgRating =
      allFeedback.reduce((sum, f) => sum + f.rating, 0) / allFeedback.length;

    await Business.findByIdAndUpdate(token.businessId, {
      rating: parseFloat(avgRating.toFixed(1)),
      ratingCount: allFeedback.length
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been recorded.',
      data: feedback
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get feedback for a business
// @route   GET /api/feedback
// @access  Public / Private
export const getBusinessFeedback = async (req, res) => {
  try {
    const businessId = req.query.businessId || (req.user && req.user.businessId);

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide businessId'
      });
    }

    const feedback = await Feedback.find({ businessId })
      .sort('-createdAt')
      .limit(50);

    const business = await Business.findById(businessId).select('name rating ratingCount');

    res.json({
      success: true,
      count: feedback.length,
      averageRating: business ? business.rating : 5.0,
      ratingCount: business ? business.ratingCount : 0,
      data: feedback
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

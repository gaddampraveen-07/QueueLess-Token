import User from '../models/User.js';
import Business from '../models/Business.js';
import Token from '../models/Token.js';
import { emitPlatformStats } from '../sockets/socketHandler.js';

// @desc    Get all businesses for admin
// @route   GET /api/admin/businesses
// @access  Private (Admin)
export const getAllBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find()
      .populate('ownerId', 'name email phone')
      .sort('-createdAt')
      .lean();

    const enriched = await Promise.all(
      businesses.map(async (b) => {
        const [totalTokens, activeTokens] = await Promise.all([
          Token.countDocuments({ businessId: b._id }),
          Token.countDocuments({ businessId: b._id, status: { $in: ['WAITING', 'SERVING'] } })
        ]);
        return {
          ...b,
          totalTokens,
          activeTokens
        };
      })
    );

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Suspend or activate a business
// @route   PUT /api/admin/businesses/:id/status
// @access  Private (Admin)
export const toggleBusinessStatus = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    const { isSuspended } = req.body;
    business.isSuspended = isSuspended !== undefined ? isSuspended : !business.isSuspended;
    await business.save();

    emitPlatformStats({ type: 'BUSINESS_STATUS_CHANGED', businessId: business._id });

    res.json({
      success: true,
      message: `Business has been ${business.isSuspended ? 'suspended' : 'activated'}`,
      data: business
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all users for admin
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'all') {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .populate('businessId', 'name category')
      .select('-password')
      .sort('-createdAt');

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Toggle user active/inactive
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot deactivate admin user' });
    }

    const { isActive } = req.body;
    user.isActive = isActive !== undefined ? isActive : !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User account is now ${user.isActive ? 'active' : 'deactivated'}`,
      data: user
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

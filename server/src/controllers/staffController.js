import User from '../models/User.js';
import Business from '../models/Business.js';

// @desc    Get staff members of a business
// @route   GET /api/staff
// @access  Private (Owner / Admin)
export const getStaff = async (req, res) => {
  try {
    const businessId = req.businessId || req.query.businessId;

    if (!businessId) {
      return res.status(400).json({ success: false, message: 'Business ID is required' });
    }

    const staff = await User.find({
      businessId,
      role: 'staff'
    }).select('-password').sort('-createdAt');

    res.json({
      success: true,
      count: staff.length,
      data: staff
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Add new staff member to business
// @route   POST /api/staff
// @access  Private (Owner / Admin)
export const addStaff = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const businessId = req.businessId || req.body.businessId;

    if (!name || !email || !password || !businessId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and businessId'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists'
      });
    }

    const staff = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'staff',
      businessId
    });

    res.status(201).json({
      success: true,
      message: 'Staff member added successfully',
      data: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        phone: staff.phone,
        businessId: staff.businessId
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Remove/Deactivate staff member
// @route   DELETE /api/staff/:id
// @access  Private (Owner / Admin)
export const removeStaff = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);

    if (!staff || staff.role !== 'staff') {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      staff.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cross-tenant access forbidden'
      });
    }

    staff.isActive = false;
    await staff.save();

    res.json({
      success: true,
      message: 'Staff member deactivated successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

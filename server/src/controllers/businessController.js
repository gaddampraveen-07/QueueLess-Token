import Business from '../models/Business.js';
import Service from '../models/Service.js';
import Token from '../models/Token.js';
import { emitQueueUpdate } from '../sockets/socketHandler.js';

// @desc    Get all businesses for directory / discovery
// @route   GET /api/businesses
// @access  Public
export const getBusinesses = async (req, res) => {
  try {
    const { search, category, city } = req.query;
    const filter = { isSuspended: { $ne: true } };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (city && city !== 'All') {
      filter.city = new RegExp(city, 'i');
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    const businesses = await Business.find(filter).lean();

    // Enrich each business with real-time queue count and estimated wait
    const enriched = await Promise.all(
      businesses.map(async (biz) => {
        const [waitingCount, servingToken, services] = await Promise.all([
          Token.countDocuments({ businessId: biz._id, status: 'WAITING' }),
          Token.findOne({ businessId: biz._id, status: 'SERVING' }).select('tokenNumber customerName serviceId'),
          Service.find({ businessId: biz._id, isActive: true }).select('name estimatedDuration price category')
        ]);

        const avgDuration = biz.averageServiceDuration || 15;
        const estimatedWaitMinutes = waitingCount * avgDuration;

        return {
          ...biz,
          waitingCount,
          servingToken: servingToken ? servingToken.tokenNumber : null,
          estimatedWaitMinutes,
          servicesCount: services.length,
          servicesPreview: services.slice(0, 3)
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

// @desc    Get single business details with full services and live queue
// @route   GET /api/businesses/:id
// @access  Public
export const getBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    if (business.isSuspended && (!req.user || req.user.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        message: 'This business is temporarily suspended by platform administration.'
      });
    }

    const [services, waitingTokens, servingTokens] = await Promise.all([
      Service.find({ businessId: business._id, isActive: true }).sort('category name'),
      Token.find({ businessId: business._id, status: 'WAITING' })
        .sort('sequenceNumber')
        .select('tokenNumber sequenceNumber status serviceId createdAt'),
      Token.find({ businessId: business._id, status: 'SERVING' })
        .select('tokenNumber customerName serviceId servingStartedAt calledAt')
        .populate('serviceId', 'name estimatedDuration')
    ]);

    const avgDuration = business.averageServiceDuration || 15;
    const estimatedWaitMinutes = waitingTokens.length * avgDuration;

    res.json({
      success: true,
      data: {
        ...business.toObject(),
        services,
        queue: {
          status: business.queueStatus,
          waitingCount: waitingTokens.length,
          serving: servingTokens,
          estimatedWaitMinutes,
          nextWaiting: waitingTokens[0] ? waitingTokens[0].tokenNumber : null
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update business profile
// @route   PUT /api/businesses/:id
// @access  Private (Owner/Admin)
export const updateBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    // Tenant check: only owner of this business or admin can update
    if (
      req.user.role !== 'admin' &&
      business.ownerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only update your own business'
      });
    }

    const {
      name,
      category,
      description,
      address,
      city,
      phone,
      email,
      operatingHours,
      averageServiceDuration,
      tokenPrefix
    } = req.body;

    if (name) business.name = name;
    if (category) business.category = category;
    if (description !== undefined) business.description = description;
    if (address) business.address = address;
    if (city) business.city = city;
    if (phone !== undefined) business.phone = phone;
    if (email !== undefined) business.email = email;
    if (operatingHours) business.operatingHours = operatingHours;
    if (averageServiceDuration) business.averageServiceDuration = averageServiceDuration;
    if (tokenPrefix) business.tokenPrefix = tokenPrefix.toUpperCase().slice(0, 3);

    await business.save();

    res.json({
      success: true,
      message: 'Business profile updated successfully',
      data: business
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Toggle business queue status (ACTIVE / PAUSED / CLOSED)
// @route   PUT /api/businesses/:id/queue-status
// @access  Private (Owner/Staff/Admin)
export const setQueueStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['ACTIVE', 'PAUSED', 'CLOSED'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid queue status. Must be ACTIVE, PAUSED, or CLOSED'
      });
    }

    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found' });
    }

    // Tenant isolation check
    if (
      req.user.role !== 'admin' &&
      business._id.toString() !== (req.user.businessId || '').toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cross-tenant access forbidden'
      });
    }

    business.queueStatus = status;
    await business.save();

    // Broadcast queue update to real-time room
    emitQueueUpdate(business._id, {
      type: 'QUEUE_STATUS_CHANGED',
      businessId: business._id,
      queueStatus: status
    });

    res.json({
      success: true,
      message: `Queue status changed to ${status}`,
      queueStatus: status
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

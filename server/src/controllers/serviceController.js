import Service from '../models/Service.js';
import Business from '../models/Business.js';

// @desc    Get services for a business
// @route   GET /api/services
// @access  Public
export const getServices = async (req, res) => {
  try {
    const businessId = req.query.businessId || (req.user && req.user.businessId);

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide businessId'
      });
    }

    const services = await Service.find({
      businessId,
      isActive: true
    }).sort('category name');

    res.json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create a new service
// @route   POST /api/services
// @access  Private (Owner/Admin)
export const createService = async (req, res) => {
  try {
    const { name, category, description, estimatedDuration, price } = req.body;
    const businessId = req.user.businessId || req.body.businessId;

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: 'Business ID is required to create a service'
      });
    }

    if (!name || !estimatedDuration) {
      return res.status(400).json({
        success: false,
        message: 'Service name and estimated duration are required'
      });
    }

    const service = await Service.create({
      businessId,
      name,
      category: category || 'General',
      description: description || '',
      estimatedDuration: Number(estimatedDuration),
      price: price ? Number(price) : 0
    });

    // Update business averageServiceDuration based on all active services
    const allServices = await Service.find({ businessId, isActive: true });
    if (allServices.length > 0) {
      const avg = Math.round(
        allServices.reduce((sum, s) => sum + s.estimatedDuration, 0) / allServices.length
      );
      await Business.findByIdAndUpdate(businessId, { averageServiceDuration: avg });
    }

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private (Owner/Admin)
export const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      service.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cross-tenant access forbidden'
      });
    }

    const { name, category, description, estimatedDuration, price, isActive } = req.body;

    if (name) service.name = name;
    if (category) service.category = category;
    if (description !== undefined) service.description = description;
    if (estimatedDuration) service.estimatedDuration = Number(estimatedDuration);
    if (price !== undefined) service.price = Number(price);
    if (isActive !== undefined) service.isActive = isActive;

    await service.save();

    // Recalculate average duration for business
    const allServices = await Service.find({ businessId: service.businessId, isActive: true });
    if (allServices.length > 0) {
      const avg = Math.round(
        allServices.reduce((sum, s) => sum + s.estimatedDuration, 0) / allServices.length
      );
      await Business.findByIdAndUpdate(service.businessId, { averageServiceDuration: avg });
    }

    res.json({
      success: true,
      message: 'Service updated successfully',
      data: service
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete a service (soft delete)
// @route   DELETE /api/services/:id
// @access  Private (Owner/Admin)
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Tenant check
    if (
      req.user.role !== 'admin' &&
      service.businessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Cross-tenant access forbidden'
      });
    }

    service.isActive = false;
    await service.save();

    res.json({
      success: true,
      message: 'Service removed successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

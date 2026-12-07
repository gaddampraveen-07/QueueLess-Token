import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'queueless_super_secret_jwt_key_2026';

// Protect routes - verify user token
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Please log in.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'none'}' is not authorized to access this route.`
      });
    }
    next();
  };
};

// Enforce multi-tenant isolation
export const tenantEnforce = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  // Admin can access all tenants
  if (req.user.role === 'admin') {
    return next();
  }

  // Business Owner or Staff must have an assigned businessId
  if (['business_owner', 'staff'].includes(req.user.role)) {
    if (!req.user.businessId) {
      return res.status(403).json({
        success: false,
        message: 'You have not been assigned to any business yet.'
      });
    }

    // If request contains businessId in params or body or query, verify it matches
    const targetBusinessId =
      req.params.businessId ||
      req.body.businessId ||
      req.query.businessId;

    if (
      targetBusinessId &&
      targetBusinessId.toString() !== req.user.businessId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Cross-tenant access forbidden. You can only manage your own business.'
      });
    }

    // Set verified businessId onto request
    req.businessId = req.user.businessId;
    return next();
  }

  // Customer is permitted to perform customer actions
  next();
};

export const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

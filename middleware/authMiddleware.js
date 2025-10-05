const Admin = require('../models/Admin');

// Middleware to verify admin authentication
const verifyAdmin = async (req, res, next) => {
  try {
    // For now, we'll use a simple approach
    // In production, you should implement proper JWT authentication
    const { authorization } = req.headers;
    
    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: 'Admin authorization required'
      });
    }

    // Simple token validation (replace with proper JWT validation)
    const token = authorization.replace('Bearer ', '');
    
    // For now, we'll skip actual token validation
    // In production, verify JWT token and get admin info
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid admin token'
    });
  }
};

// Middleware to verify user authentication
const verifyUser = async (req, res, next) => {
  try {
    // For now, we'll use a simple approach
    // In production, you should implement proper JWT authentication
    const { authorization } = req.headers;
    
    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: 'User authorization required'
      });
    }

    // Simple token validation (replace with proper JWT validation)
    const token = authorization.replace('Bearer ', '');
    
    // For now, we'll skip actual token validation
    // In production, verify JWT token and get user info
    next();
  } catch (error) {
    console.error('User auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid user token'
    });
  }
};

module.exports = {
  verifyAdmin,
  verifyUser
};



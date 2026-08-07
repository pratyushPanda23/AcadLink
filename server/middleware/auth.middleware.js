const jwt = require("jsonwebtoken");
const ExpressError = require("../utils/ExpressError");
const User = require("../models/User");
const wrapAsync = require("../utils/wrapAsync");

// Middleware to check if user is authenticated
exports.requireAuth = wrapAsync(async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    throw new ExpressError(401, "Not authenticated. Please log in.");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  // Check if user still exists in database
  const user = await User.findById(decoded.userId).select("-passwordHash");
  if (!user) {
    throw new ExpressError(401, "User not found. Please log in again.");
  }

  if (user.isActive === false) {
    throw new ExpressError(403, "Account deactivated. Please contact support.");
  }

  req.user = user;
  next();
});

// Middleware for Role-Based Access Control (RBAC)
exports.requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ExpressError(403, "Forbidden. You do not have permission to perform this action.");
    }
    next();
  };
};

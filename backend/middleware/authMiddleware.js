const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const DeliveryPartner = require("../models/DeliveryPartner");

// Verifies JWT and attaches req.user (with role) based on token payload
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let account;

    if (decoded.role === "vendor") {
      account = await Vendor.findById(decoded.id).select("-password");
    } else if (decoded.role === "delivery") {
      account = await DeliveryPartner.findById(decoded.id).select("-password");
    } else {
      // customer or admin both live in User collection
      account = await User.findById(decoded.id).select("-password");
    }

    if (!account) {
      res.status(401);
      throw new Error("Not authorized, account not found");
    }

    req.user = account;
    req.role = decoded.role;
    next();
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized, token invalid or expired");
  }
});

// Usage: authorize("admin"), authorize("vendor", "admin")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      res.status(403);
      throw new Error(`Role '${req.role}' is not permitted to access this resource`);
    }
    next();
  };
};

module.exports = { protect, authorize };

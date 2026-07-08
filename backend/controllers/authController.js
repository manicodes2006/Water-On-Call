const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const DeliveryPartner = require("../models/DeliveryPartner");
const generateToken = require("../utils/generateToken");

// ---------- CUSTOMER ----------

// @route POST /api/auth/customer/register
const registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error("Please provide name, email, phone and password");
  }

  const exists = await User.findOne({ $or: [{ email }, { phone }] });
  if (exists) {
    res.status(400);
    throw new Error("Account with this email or phone already exists");
  }

  const user = await User.create({ name, email, phone, password, role: "customer" });

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id, "customer"),
    },
  });
});

// @route POST /api/auth/customer/login
const loginCustomer = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, role: "customer" }).select("+password");

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("This account has been deactivated. Contact support.");
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, "customer"),
    },
  });
});

// ---------- VENDOR ----------

// @route POST /api/auth/vendor/register
const registerVendor = asyncHandler(async (req, res) => {
  const { businessName, ownerName, email, phone, password, gstNumber } = req.body;

  if (!businessName || !ownerName || !email || !phone || !password) {
    res.status(400);
    throw new Error("Please fill all required fields");
  }

  const exists = await Vendor.findOne({ $or: [{ email }, { phone }] });
  if (exists) {
    res.status(400);
    throw new Error("Vendor account already exists with this email or phone");
  }

  const vendor = await Vendor.create({
    businessName,
    ownerName,
    email,
    phone,
    password,
    gstNumber,
    status: "pending", // requires admin approval before going live
  });

  res.status(201).json({
    success: true,
    message: "Registration successful. Your account is pending admin approval.",
    data: {
      _id: vendor._id,
      businessName: vendor.businessName,
      email: vendor.email,
      status: vendor.status,
      token: generateToken(vendor._id, "vendor"),
    },
  });
});

// @route POST /api/auth/vendor/login
const loginVendor = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const vendor = await Vendor.findOne({ email }).select("+password");

  if (!vendor || !(await vendor.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (vendor.status === "pending") {
    res.status(403);
    throw new Error("Your account is still pending admin approval");
  }
  if (vendor.status === "rejected" || vendor.status === "suspended") {
    res.status(403);
    throw new Error(`Your account has been ${vendor.status}. Contact support.`);
  }

  res.json({
    success: true,
    data: {
      _id: vendor._id,
      businessName: vendor.businessName,
      email: vendor.email,
      status: vendor.status,
      token: generateToken(vendor._id, "vendor"),
    },
  });
});

// ---------- DELIVERY PARTNER ----------

// @route POST /api/auth/delivery/register
const registerDeliveryPartner = asyncHandler(async (req, res) => {
  const { name, email, phone, password, vehicleType, vehicleNumber } = req.body;

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error("Please fill all required fields");
  }

  const exists = await DeliveryPartner.findOne({ $or: [{ email }, { phone }] });
  if (exists) {
    res.status(400);
    throw new Error("Delivery partner already registered with this email or phone");
  }

  const partner = await DeliveryPartner.create({
    name,
    email,
    phone,
    password,
    vehicleType,
    vehicleNumber,
    status: "pending",
  });

  res.status(201).json({
    success: true,
    message: "Registration successful. Pending admin approval.",
    data: {
      _id: partner._id,
      name: partner.name,
      status: partner.status,
      token: generateToken(partner._id, "delivery"),
    },
  });
});

// @route POST /api/auth/delivery/login
const loginDeliveryPartner = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const partner = await DeliveryPartner.findOne({ email }).select("+password");

  if (!partner || !(await partner.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (partner.status !== "approved") {
    res.status(403);
    throw new Error(`Account status: ${partner.status}. Contact admin.`);
  }

  res.json({
    success: true,
    data: {
      _id: partner._id,
      name: partner.name,
      status: partner.status,
      token: generateToken(partner._id, "delivery"),
    },
  });
});

// ---------- ADMIN ----------

// @route POST /api/auth/admin/login
// Note: admin accounts are seeded directly in DB (utils/seed.js), not self-registered
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await User.findOne({ email, role: "admin" }).select("+password");

  if (!admin || !(await admin.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    success: true,
    data: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      token: generateToken(admin._id, "admin"),
    },
  });
});

// @route GET /api/auth/me  (works for any logged-in role, set by protect middleware)
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user, role: req.role });
});

module.exports = {
  registerCustomer,
  loginCustomer,
  registerVendor,
  loginVendor,
  registerDeliveryPartner,
  loginDeliveryPartner,
  loginAdmin,
  getMe,
};

const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const DeliveryPartner = require("../models/DeliveryPartner");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");

// ---------- DASHBOARD ----------

// @route GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalCustomers,
    totalVendors,
    pendingVendors,
    totalDeliveryPartners,
    pendingDeliveryPartners,
    totalOrders,
    ordersToday,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Vendor.countDocuments(),
    Vendor.countDocuments({ status: "pending" }),
    DeliveryPartner.countDocuments(),
    DeliveryPartner.countDocuments({ status: "pending" }),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: new Date().setHours(0, 0, 0, 0) } }),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$pricing.total" } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalVendors,
      pendingVendors,
      totalDeliveryPartners,
      pendingDeliveryPartners,
      totalOrders,
      ordersToday,
      totalRevenue: revenueAgg[0]?.total || 0,
    },
  });
});

// ---------- USER MANAGEMENT ----------

// @route GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: "customer" }).select("-password").sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

// @route PATCH /api/admin/users/:userId/toggle-status
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: { isActive: user.isActive } });
});

// ---------- VENDOR APPROVAL ----------

// @route GET /api/admin/vendors?status=pending
const getAllVendors = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const vendors = await Vendor.find(filter).select("-password").sort({ createdAt: -1 });
  res.json({ success: true, count: vendors.length, data: vendors });
});

// @route PATCH /api/admin/vendors/:vendorId/approve
const approveVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(
    req.params.vendorId,
    { status: "approved" },
    { new: true }
  );
  if (!vendor) {
    res.status(404);
    throw new Error("Vendor not found");
  }
  res.json({ success: true, message: "Vendor approved", data: vendor });
});

// @route PATCH /api/admin/vendors/:vendorId/reject
const rejectVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(
    req.params.vendorId,
    { status: "rejected" },
    { new: true }
  );
  res.json({ success: true, message: "Vendor rejected", data: vendor });
});

// @route PATCH /api/admin/vendors/:vendorId/suspend
const suspendVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(
    req.params.vendorId,
    { status: "suspended" },
    { new: true }
  );
  res.json({ success: true, message: "Vendor suspended", data: vendor });
});

// ---------- DELIVERY PARTNER APPROVAL ----------

// @route GET /api/admin/delivery-partners?status=pending
const getAllDeliveryPartners = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const partners = await DeliveryPartner.find(filter).select("-password").sort({ createdAt: -1 });
  res.json({ success: true, count: partners.length, data: partners });
});

// @route PATCH /api/admin/delivery-partners/:partnerId/approve
const approveDeliveryPartner = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findByIdAndUpdate(
    req.params.partnerId,
    { status: "approved" },
    { new: true }
  );
  if (!partner) {
    res.status(404);
    throw new Error("Delivery partner not found");
  }
  res.json({ success: true, message: "Delivery partner approved", data: partner });
});

// @route PATCH /api/admin/delivery-partners/:partnerId/reject
const rejectDeliveryPartner = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findByIdAndUpdate(
    req.params.partnerId,
    { status: "rejected" },
    { new: true }
  );
  res.json({ success: true, message: "Delivery partner rejected", data: partner });
});

// ---------- ORDER OVERSIGHT ----------

// @route GET /api/admin/orders?status=placed
const getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate("customer", "name phone")
    .populate("vendor", "businessName")
    .populate("deliveryPartner", "name phone")
    .sort({ createdAt: -1 })
    .limit(200);

  res.json({ success: true, count: orders.length, data: orders });
});

// ---------- COUPON MANAGEMENT ----------

// @route POST /api/admin/coupons
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, data: coupon });
});

// @route GET /api/admin/coupons
const getAllCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, count: coupons.length, data: coupons });
});

// @route PATCH /api/admin/coupons/:couponId/toggle
const toggleCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.couponId);
  if (!coupon) {
    res.status(404);
    throw new Error("Coupon not found");
  }
  coupon.isActive = !coupon.isActive;
  await coupon.save();
  res.json({ success: true, data: coupon });
});

// ---------- REPORTS / ANALYTICS ----------

// @route GET /api/admin/reports/revenue?days=30
const getRevenueReport = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const report = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate }, status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        orders: { $sum: 1 },
        revenue: { $sum: "$pricing.total" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ success: true, data: report });
});

// @route GET /api/admin/reports/top-vendors
const getTopVendors = asyncHandler(async (req, res) => {
  const report = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: "$vendor",
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: "$pricing.total" },
      },
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "vendors",
        localField: "_id",
        foreignField: "_id",
        as: "vendorInfo",
      },
    },
    { $unwind: "$vendorInfo" },
    {
      $project: {
        businessName: "$vendorInfo.businessName",
        totalOrders: 1,
        totalRevenue: 1,
      },
    },
  ]);

  res.json({ success: true, data: report });
});

module.exports = {
  getDashboard,
  getAllUsers,
  toggleUserStatus,
  getAllVendors,
  approveVendor,
  rejectVendor,
  suspendVendor,
  getAllDeliveryPartners,
  approveDeliveryPartner,
  rejectDeliveryPartner,
  getAllOrders,
  createCoupon,
  getAllCoupons,
  toggleCoupon,
  getRevenueReport,
  getTopVendors,
};

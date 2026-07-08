const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const DeliveryPartner = require("../models/DeliveryPartner");

// @route PATCH /api/delivery/availability
const setAvailability = asyncHandler(async (req, res) => {
  const { isAvailable } = req.body;
  const partner = await DeliveryPartner.findByIdAndUpdate(
    req.user._id,
    { isAvailable },
    { new: true }
  );
  res.json({ success: true, data: { isAvailable: partner.isAvailable } });
});

// @route PATCH /api/delivery/location
const updateLocation = asyncHandler(async (req, res) => {
  const { lat, lng } = req.body;
  await DeliveryPartner.findByIdAndUpdate(req.user._id, {
    currentLocation: { lat, lng, updatedAt: new Date() },
  });
  res.json({ success: true, message: "Location updated" });
});

// @route GET /api/delivery/orders/available
// Orders that are out_for_delivery-ready but have no partner assigned yet
const getAvailableOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    deliveryPartner: { $exists: false },
    status: { $in: ["preparing"] },
  })
    .populate("vendor", "businessName address")
    .sort({ createdAt: 1 });

  res.json({ success: true, count: orders.length, data: orders });
});

// @route PATCH /api/delivery/orders/:orderId/accept
const acceptOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.deliveryPartner) {
    res.status(400);
    throw new Error("Order already assigned to another delivery partner");
  }

  order.deliveryPartner = req.user._id;
  order.statusHistory.push({ status: order.status, note: "Delivery partner assigned" });
  await order.save();

  res.json({ success: true, data: order });
});

// @route GET /api/delivery/orders/my
const getMyDeliveries = asyncHandler(async (req, res) => {
  const orders = await Order.find({ deliveryPartner: req.user._id })
    .populate("customer", "name phone")
    .populate("vendor", "businessName address")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: orders.length, data: orders });
});

// @route PATCH /api/delivery/orders/:orderId/status
const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ["out_for_delivery", "delivered"];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
  }

  const order = await Order.findOne({ _id: req.params.orderId, deliveryPartner: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found or not assigned to you");
  }

  order.status = status;
  order.statusHistory.push({ status, note });

  if (status === "delivered") {
    order.proofOfDelivery.deliveredAt = new Date();
    if (req.body.photoUrl) order.proofOfDelivery.photoUrl = req.body.photoUrl;
    if (order.payment.method === "cod") {
      order.payment.status = "paid";
      order.payment.paidAt = new Date();
    }

    // Credit delivery earnings (flat fee model for MVP)
    const deliveryFee = order.pricing.deliveryFee || 25;
    const partner = await DeliveryPartner.findById(req.user._id);
    partner.earnings.totalEarned += deliveryFee;
    partner.earnings.availableBalance += deliveryFee;
    await partner.save();
  }

  await order.save();
  res.json({ success: true, data: order });
});

// @route GET /api/delivery/earnings
const getDeliveryEarnings = asyncHandler(async (req, res) => {
  const partner = await DeliveryPartner.findById(req.user._id).select("earnings");
  res.json({ success: true, data: partner.earnings });
});

// @route POST /api/delivery/attendance
const markAttendance = asyncHandler(async (req, res) => {
  const { status } = req.body; // "present" | "absent"
  const partner = await DeliveryPartner.findById(req.user._id);
  partner.attendance.push({ status, date: new Date() });
  await partner.save();
  res.json({ success: true, message: "Attendance marked" });
});

module.exports = {
  setAvailability,
  updateLocation,
  getAvailableOrders,
  acceptOrder,
  getMyDeliveries,
  updateDeliveryStatus,
  getDeliveryEarnings,
  markAttendance,
};

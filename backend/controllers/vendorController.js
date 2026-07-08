const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Vendor = require("../models/Vendor");

// ---------- PROFILE ----------

// @route GET /api/vendor/profile
const getVendorProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

// @route PUT /api/vendor/profile
const updateVendorProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["businessName", "address", "serviceAreas"];
  const updates = {};
  allowedFields.forEach((f) => {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  });

  const vendor = await Vendor.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, data: vendor });
});

// ---------- PRODUCTS / INVENTORY ----------

// @route POST /api/vendor/products
const addProduct = asyncHandler(async (req, res) => {
  const { name, brand, category, price, mrp, stock, unit, image, description } = req.body;

  const product = await Product.create({
    vendor: req.user._id,
    name,
    brand,
    category,
    price,
    mrp,
    stock,
    unit,
    image,
    description,
  });

  res.status(201).json({ success: true, data: product });
});

// @route GET /api/vendor/products
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ vendor: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: products.length, data: products });
});

// @route PUT /api/vendor/products/:productId
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.productId, vendor: req.user._id });
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  Object.assign(product, req.body);
  await product.save();

  res.json({ success: true, data: product });
});

// @route DELETE /api/vendor/products/:productId
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.productId, vendor: req.user._id });
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, message: "Product deleted" });
});

// @route PATCH /api/vendor/products/:productId/stock
const updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const product = await Product.findOneAndUpdate(
    { _id: req.params.productId, vendor: req.user._id },
    { stock },
    { new: true }
  );
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, data: product });
});

// ---------- ORDERS ----------

// @route GET /api/vendor/orders?status=placed
const getVendorOrders = asyncHandler(async (req, res) => {
  const filter = { vendor: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate("customer", "name phone")
    .populate("deliveryPartner", "name phone")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: orders.length, data: orders });
});

// @route PATCH /api/vendor/orders/:orderId/status
// Valid vendor transitions: placed -> confirmed -> preparing -> out_for_delivery
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ["confirmed", "preparing", "out_for_delivery", "cancelled"];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(", ")}`);
  }

  const order = await Order.findOne({ _id: req.params.orderId, vendor: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.status = status;
  order.statusHistory.push({ status, note });

  // Credit vendor earnings once order is confirmed and paid (or COD dispatched)
  if (status === "out_for_delivery") {
    const vendor = await Vendor.findById(req.user._id);
    const commissionCut = (order.pricing.total * vendor.commissionRate) / 100;
    const vendorShare = order.pricing.total - commissionCut;
    vendor.earnings.totalEarned += vendorShare;
    vendor.earnings.availableBalance += vendorShare;
    await vendor.save();
  }

  await order.save();
  res.json({ success: true, data: order });
});

// @route POST /api/vendor/orders/:orderId/assign-delivery
const assignDeliveryPartner = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;
  const order = await Order.findOne({ _id: req.params.orderId, vendor: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.deliveryPartner = deliveryPartnerId;
  await order.save();

  res.json({ success: true, data: order });
});

// ---------- EARNINGS & ANALYTICS ----------

// @route GET /api/vendor/earnings
const getEarnings = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.user._id).select("earnings");
  res.json({ success: true, data: vendor.earnings });
});

// @route POST /api/vendor/earnings/withdraw
const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const vendor = await Vendor.findById(req.user._id);

  if (amount > vendor.earnings.availableBalance) {
    res.status(400);
    throw new Error("Withdrawal amount exceeds available balance");
  }

  vendor.earnings.availableBalance -= amount;
  vendor.earnings.withdrawn += amount;
  await vendor.save();

  res.json({ success: true, message: "Withdrawal request submitted", data: vendor.earnings });
});

// @route GET /api/vendor/analytics
const getVendorAnalytics = asyncHandler(async (req, res) => {
  const vendorId = req.user._id;

  const [totalOrders, deliveredOrders, cancelledOrders, revenueAgg, topProducts] = await Promise.all([
    Order.countDocuments({ vendor: vendorId }),
    Order.countDocuments({ vendor: vendorId, status: "delivered" }),
    Order.countDocuments({ vendor: vendorId, status: "cancelled" }),
    Order.aggregate([
      { $match: { vendor: vendorId, status: { $ne: "cancelled" } } },
      { $group: { _id: null, totalRevenue: { $sum: "$pricing.total" } } },
    ]),
    Order.aggregate([
      { $match: { vendor: vendorId, status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.name", totalSold: { $sum: "$items.quantity" } } },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      topProducts,
    },
  });
});

module.exports = {
  getVendorProfile,
  updateVendorProfile,
  addProduct,
  getMyProducts,
  updateProduct,
  deleteProduct,
  updateStock,
  getVendorOrders,
  updateOrderStatus,
  assignDeliveryPartner,
  getEarnings,
  requestWithdrawal,
  getVendorAnalytics,
};

const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const Review = require("../models/Review");
const generateOrderNumber = require("../utils/generateOrderNumber");

// ---------- ADDRESSES ----------

// @route POST /api/customer/addresses
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { label, line1, line2, city, state, pincode, lat, lng, isDefault } = req.body;

  if (isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  user.addresses.push({ label, line1, line2, city, state, pincode, lat, lng, isDefault });
  await user.save();

  res.status(201).json({ success: true, data: user.addresses });
});

// @route GET /api/customer/addresses
const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user.addresses });
});

// @route DELETE /api/customer/addresses/:addressId
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
  await user.save();
  res.json({ success: true, data: user.addresses });
});

// ---------- BROWSE VENDORS / PRODUCTS ----------

// @route GET /api/customer/vendors?pincode=110001
const browseVendors = asyncHandler(async (req, res) => {
  const { pincode, search } = req.query;
  const query = { status: "approved", isActive: true };

  if (pincode) query.serviceAreas = pincode;
  if (search) query.businessName = { $regex: search, $options: "i" };

  const vendors = await Vendor.find(query).select(
    "businessName address rating serviceAreas commissionRate"
  );

  res.json({ success: true, count: vendors.length, data: vendors });
});

// @route GET /api/customer/vendors/:vendorId/products
const getVendorProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ vendor: req.params.vendorId, isAvailable: true });
  res.json({ success: true, count: products.length, data: products });
});

// @route GET /api/customer/products/compare?category=jar_20l&pincode=110001
// Price comparison across vendors for a given product category
const compareProductPrices = asyncHandler(async (req, res) => {
  const { category, pincode } = req.query;

  const vendorFilter = { status: "approved", isActive: true };
  if (pincode) vendorFilter.serviceAreas = pincode;

  const vendors = await Vendor.find(vendorFilter).select("_id businessName rating");
  const vendorIds = vendors.map((v) => v._id);

  const products = await Product.find({
    vendor: { $in: vendorIds },
    category: category || "jar_20l",
    isAvailable: true,
  })
    .populate("vendor", "businessName rating")
    .sort({ price: 1 });

  res.json({ success: true, count: products.length, data: products });
});

// ---------- ORDERS ----------

// @route POST /api/customer/orders
const placeOrder = asyncHandler(async (req, res) => {
  const {
    vendorId,
    items, // [{ productId, quantity }]
    addressId,
    orderType,
    scheduledFor,
    subscriptionFrequency,
    couponCode,
    paymentMethod,
  } = req.body;

  const user = await User.findById(req.user._id);
  const address = user.addresses.id(addressId);
  if (!address) {
    res.status(400);
    throw new Error("Delivery address not found");
  }

  const vendor = await Vendor.findById(vendorId);
  if (!vendor || vendor.status !== "approved") {
    res.status(400);
    throw new Error("Vendor unavailable");
  }

  // Build order items and validate stock
  let subtotal = 0;
  const orderItems = [];
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isAvailable) {
      res.status(400);
      throw new Error(`Product unavailable: ${item.productId}`);
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });
    subtotal += product.price * item.quantity;
  }

  // Apply coupon
  let discount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!coupon || coupon.validTill < new Date() || subtotal < coupon.minOrderValue) {
      res.status(400);
      throw new Error("Coupon invalid or minimum order value not met");
    }
    discount =
      coupon.discountType === "flat"
        ? coupon.discountValue
        : Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
  }

  const deliveryFee = subtotal >= 300 ? 0 : 30; // free delivery above ₹300
  const total = Math.max(subtotal + deliveryFee - discount, 0);

  // Wallet payment check
  if (paymentMethod === "wallet" && user.wallet.balance < total) {
    res.status(400);
    throw new Error("Insufficient wallet balance");
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customer: user._id,
    vendor: vendor._id,
    items: orderItems,
    deliveryAddress: {
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      lat: address.lat,
      lng: address.lng,
    },
    pricing: { subtotal, deliveryFee, discount, total },
    couponApplied: coupon ? coupon._id : undefined,
    orderType: orderType || "instant",
    scheduledFor,
    subscriptionFrequency,
    payment: { method: paymentMethod || "cod", status: paymentMethod === "wallet" ? "paid" : "pending" },
    status: "placed",
    statusHistory: [{ status: "placed", note: "Order placed by customer" }],
  });

  // Deduct stock
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
  }

  // Deduct wallet if used
  if (paymentMethod === "wallet") {
    user.wallet.balance -= total;
    user.wallet.transactions.push({ type: "debit", amount: total, reason: `Order ${order.orderNumber}` });
    await user.save();
  }

  if (coupon) {
    coupon.totalRedemptions += 1;
    await coupon.save();
  }

  res.status(201).json({ success: true, data: order });
});

// @route GET /api/customer/orders
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate("vendor", "businessName")
    .populate("deliveryPartner", "name phone")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, data: orders });
});

// @route GET /api/customer/orders/:orderId
const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.user._id })
    .populate("vendor", "businessName address")
    .populate("deliveryPartner", "name phone currentLocation");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json({ success: true, data: order });
});

// @route PATCH /api/customer/orders/:orderId/cancel
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (["out_for_delivery", "delivered", "cancelled"].includes(order.status)) {
    res.status(400);
    throw new Error(`Cannot cancel an order that is already ${order.status}`);
  }

  order.status = "cancelled";
  order.statusHistory.push({ status: "cancelled", note: "Cancelled by customer" });
  await order.save();

  // Restock items
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  res.json({ success: true, data: order });
});

// ---------- WALLET ----------

// @route GET /api/customer/wallet
const getWallet = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user.wallet });
});

// @route POST /api/customer/wallet/add
// In production this confirms a Razorpay payment first; simplified here for MVP
const addToWallet = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error("Enter a valid amount");
  }

  const user = await User.findById(req.user._id);
  user.wallet.balance += amount;
  user.wallet.transactions.push({ type: "credit", amount, reason: "Wallet top-up" });
  await user.save();

  res.json({ success: true, data: user.wallet });
});

// ---------- REVIEWS ----------

// @route POST /api/customer/reviews
const addReview = asyncHandler(async (req, res) => {
  const { orderId, rating, comment } = req.body;

  const order = await Order.findOne({ _id: orderId, customer: req.user._id });
  if (!order || order.status !== "delivered") {
    res.status(400);
    throw new Error("You can only review delivered orders");
  }
  if (order.review) {
    res.status(400);
    throw new Error("Order already reviewed");
  }

  const review = await Review.create({
    order: order._id,
    customer: req.user._id,
    vendor: order.vendor,
    rating,
    comment,
  });

  order.review = review._id;
  await order.save();

  // Recalculate vendor rating
  const vendor = await Vendor.findById(order.vendor);
  const newCount = vendor.rating.count + 1;
  const newAvg = (vendor.rating.average * vendor.rating.count + rating) / newCount;
  vendor.rating = { average: Number(newAvg.toFixed(2)), count: newCount };
  await vendor.save();

  res.status(201).json({ success: true, data: review });
});

module.exports = {
  addAddress,
  getAddresses,
  deleteAddress,
  browseVendors,
  getVendorProducts,
  compareProductPrices,
  placeOrder,
  getMyOrders,
  trackOrder,
  cancelOrder,
  getWallet,
  addToWallet,
  addReview,
};

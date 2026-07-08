const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboard);

router.get("/users", getAllUsers);
router.patch("/users/:userId/toggle-status", toggleUserStatus);

router.get("/vendors", getAllVendors);
router.patch("/vendors/:vendorId/approve", approveVendor);
router.patch("/vendors/:vendorId/reject", rejectVendor);
router.patch("/vendors/:vendorId/suspend", suspendVendor);

router.get("/delivery-partners", getAllDeliveryPartners);
router.patch("/delivery-partners/:partnerId/approve", approveDeliveryPartner);
router.patch("/delivery-partners/:partnerId/reject", rejectDeliveryPartner);

router.get("/orders", getAllOrders);

router.route("/coupons").post(createCoupon).get(getAllCoupons);
router.patch("/coupons/:couponId/toggle", toggleCoupon);

router.get("/reports/revenue", getRevenueReport);
router.get("/reports/top-vendors", getTopVendors);

module.exports = router;

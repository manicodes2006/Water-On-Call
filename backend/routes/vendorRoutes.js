const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/vendorController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect, authorize("vendor"));

router.route("/profile").get(getVendorProfile).put(updateVendorProfile);

router.route("/products").post(addProduct).get(getMyProducts);
router.route("/products/:productId").put(updateProduct).delete(deleteProduct);
router.patch("/products/:productId/stock", updateStock);

router.get("/orders", getVendorOrders);
router.patch("/orders/:orderId/status", updateOrderStatus);
router.post("/orders/:orderId/assign-delivery", assignDeliveryPartner);

router.get("/earnings", getEarnings);
router.post("/earnings/withdraw", requestWithdrawal);

router.get("/analytics", getVendorAnalytics);

module.exports = router;

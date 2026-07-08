const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/customerController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect, authorize("customer"));

router.route("/addresses").post(addAddress).get(getAddresses);
router.delete("/addresses/:addressId", deleteAddress);

router.get("/vendors", browseVendors);
router.get("/vendors/:vendorId/products", getVendorProducts);
router.get("/products/compare", compareProductPrices);

router.route("/orders").post(placeOrder).get(getMyOrders);
router.get("/orders/:orderId", trackOrder);
router.patch("/orders/:orderId/cancel", cancelOrder);

router.route("/wallet").get(getWallet);
router.post("/wallet/add", addToWallet);

router.post("/reviews", addReview);

module.exports = router;

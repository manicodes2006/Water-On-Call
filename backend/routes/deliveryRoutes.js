const express = require("express");
const router = express.Router();
const {
  setAvailability,
  updateLocation,
  getAvailableOrders,
  acceptOrder,
  getMyDeliveries,
  updateDeliveryStatus,
  getDeliveryEarnings,
  markAttendance,
} = require("../controllers/deliveryController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect, authorize("delivery"));

router.patch("/availability", setAvailability);
router.patch("/location", updateLocation);

router.get("/orders/available", getAvailableOrders);
router.get("/orders/my", getMyDeliveries);
router.patch("/orders/:orderId/accept", acceptOrder);
router.patch("/orders/:orderId/status", updateDeliveryStatus);

router.get("/earnings", getDeliveryEarnings);
router.post("/attendance", markAttendance);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  registerCustomer,
  loginCustomer,
  registerVendor,
  loginVendor,
  registerDeliveryPartner,
  loginDeliveryPartner,
  loginAdmin,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/customer/register", registerCustomer);
router.post("/customer/login", loginCustomer);

router.post("/vendor/register", registerVendor);
router.post("/vendor/login", loginVendor);

router.post("/delivery/register", registerDeliveryPartner);
router.post("/delivery/login", loginDeliveryPartner);

router.post("/admin/login", loginAdmin);

router.get("/me", protect, getMe);

module.exports = router;

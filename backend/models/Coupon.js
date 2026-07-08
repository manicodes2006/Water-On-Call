const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String },
    discountType: { type: String, enum: ["flat", "percentage"], required: true },
    discountValue: { type: Number, required: true },
    maxDiscount: { type: Number }, // cap for percentage coupons
    minOrderValue: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 1 }, // per user
    totalRedemptions: { type: Number, default: 0 },
    validFrom: { type: Date, default: Date.now },
    validTill: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    applicableVendors: [{ type: mongoose.Schema.Types.ObjectId, ref: "Vendor" }], // empty = all vendors
  },
  { timestamps: true }
);

module.exports = mongoose.model("Coupon", couponSchema);

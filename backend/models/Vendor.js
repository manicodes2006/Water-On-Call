const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const vendorSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6, select: false },

    gstNumber: { type: String },
    kycDocuments: [
      {
        docType: String, // aadhar, pan, gst_certificate, shop_license
        url: String,
        verified: { type: Boolean, default: false },
      },
    ],

    address: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
      lat: Number,
      lng: Number,
    },

    serviceAreas: [{ type: String }], // pincodes served

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },

    commissionRate: { type: Number, default: 10 }, // % taken by platform

    earnings: {
      totalEarned: { type: Number, default: 0 },
      availableBalance: { type: Number, default: 0 },
      withdrawn: { type: Number, default: 0 },
    },

    rating: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },

    staff: [
      {
        name: String,
        phone: String,
        role: String, // packer, driver-coordinator etc
      },
    ],

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

vendorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

vendorSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Vendor", vendorSchema);

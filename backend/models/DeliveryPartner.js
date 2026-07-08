const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const deliveryPartnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6, select: false },

    vehicleType: { type: String, enum: ["bike", "cycle", "van", "on_foot"], default: "bike" },
    vehicleNumber: { type: String },

    kycDocuments: [
      {
        docType: String, // aadhar, driving_license
        url: String,
        verified: { type: Boolean, default: false },
      },
    ],

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },

    isAvailable: { type: Boolean, default: false },
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },

    earnings: {
      totalEarned: { type: Number, default: 0 },
      availableBalance: { type: Number, default: 0 },
      withdrawn: { type: Number, default: 0 },
    },

    rating: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },

    attendance: [
      {
        date: { type: Date, default: Date.now },
        status: { type: String, enum: ["present", "absent"] },
      },
    ],
  },
  { timestamps: true }
);

deliveryPartnerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

deliveryPartnerSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("DeliveryPartner", deliveryPartnerSchema);

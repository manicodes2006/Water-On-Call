const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor", required: true },
    name: { type: String, required: true, trim: true }, // e.g. "Bisleri 20L Jar"
    brand: { type: String, required: true },
    category: {
      type: String,
      enum: ["jar_20l", "bottle_1l", "bottle_500ml", "can_5l", "other"],
      default: "jar_20l",
    },
    price: { type: Number, required: true },
    mrp: { type: Number },
    stock: { type: Number, required: true, default: 0 },
    unit: { type: String, default: "piece" },
    image: { type: String },
    isAvailable: { type: Boolean, default: true },
    description: { type: String },
  },
  { timestamps: true }
);

productSchema.index({ vendor: 1, isAvailable: 1 });

module.exports = mongoose.model("Product", productSchema);

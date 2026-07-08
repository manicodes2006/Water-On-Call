// Run with: npm run seed
// Creates one admin account so you can log in to the admin dashboard.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log(`Admin already exists: ${existingAdmin.email}`);
      process.exit(0);
    }

    const admin = await User.create({
      name: "Admin",
      email: "admin@wateroncall.com",
      phone: "9999999999",
      password: "Admin@123", // change this immediately after first login
      role: "admin",
      isVerified: true,
    });

    console.log("Admin account created:");
    console.log(`  Email: ${admin.email}`);
    console.log(`  Password: Admin@123`);
    console.log("  IMPORTANT: change this password after first login.");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seed();

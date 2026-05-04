// data/seed.js
// Run: node data/seed.js
// Creates the owner/admin account

require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const User     = require("../models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/royal-edge-salon";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Remove existing owner account if any
    await User.deleteOne({ role: "owner" });

    const salt     = await bcrypt.genSalt(10);
    const password = await bcrypt.hash("admin123", salt);

    await User.create({
      name:     "Rohan Jadhav",
      email:    "owner@royaledge.com",
      phone:    "9876543210",
      password: password,
      role:     "owner",
    });

    console.log("✦ Owner account created:");
    console.log("  Email:    owner@royaledge.com");
    console.log("  Password: admin123");
    console.log("  Role:     owner");
    console.log("");
    console.log("Change the password after first login!");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();

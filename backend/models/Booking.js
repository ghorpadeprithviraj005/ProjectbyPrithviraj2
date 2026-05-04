// models/Booking.js
const mongoose = require("mongoose");

// ── The 4 barbers at Royal Edge ───────────────────
const BARBERS = [
  { name: "Tejas Patil",      gender: "Male"   },
  { name: "Rohan Jadhav",     gender: "Male"   },
  { name: "Priyanka Sharma",  gender: "Female" },
  { name: "Ayesha Kapoor",    gender: "Female" },
];

const MAX_BOOKINGS_PER_SLOT = 4;

const bookingSchema = new mongoose.Schema(
  {
    customer_name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    customer_email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    customer_phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    service: {
      type: String,
      required: [true, "Service is required"],
      trim: true,
    },
    // Auto-assigned barber name
    barber: {
      type: String,
      required: true,
      trim: true,
    },
    appointment_date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    time_slot: {
      type: String,
      required: [true, "Time slot is required"],
      trim: true,
    },
    // pending → completed (admin marks it)
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    // Reference to registered user (optional)
    user_ref: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// ─────────────────────────────────────────────────
// Static: count how many bookings exist for a slot
// ─────────────────────────────────────────────────
bookingSchema.statics.countSlotBookings = async function (date, timeSlot) {
  return this.countDocuments({
    appointment_date: date,
    time_slot: timeSlot,
    status: { $ne: "cancelled" },
  });
};

// ─────────────────────────────────────────────────
// Static: auto-assign next available barber for a slot
// Returns barber name or null if slot is full
// ─────────────────────────────────────────────────
bookingSchema.statics.assignBarber = async function (date, timeSlot) {
  const existingBookings = await this.find({
    appointment_date: date,
    time_slot: timeSlot,
    status: { $ne: "cancelled" },
  }).select("barber");

  if (existingBookings.length >= MAX_BOOKINGS_PER_SLOT) {
    return null; // Slot is full
  }

  const assignedBarbers = existingBookings.map((b) => b.barber);

  // Find first barber not yet assigned in this slot
  for (const barber of BARBERS) {
    if (!assignedBarbers.includes(barber.name)) {
      return barber.name;
    }
  }

  return null; // All barbers taken
};

module.exports = mongoose.model("Booking", bookingSchema);
module.exports.BARBERS = BARBERS;
module.exports.MAX_BOOKINGS_PER_SLOT = MAX_BOOKINGS_PER_SLOT;

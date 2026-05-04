// controllers/bookingController.js
const Booking = require("../models/Booking");

// Available time slots for the salon
const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "1:00 PM",  "1:30 PM",  "2:00 PM",  "2:30 PM",
  "3:00 PM",  "3:30 PM",  "4:00 PM",  "4:30 PM",
  "5:00 PM",  "5:30 PM",  "6:00 PM",  "6:30 PM",
];

// ─────────────────────────────────────────────────
// POST /api/bookings — Create booking (Public)
// Auto-assigns a barber; fails if slot is full
// ─────────────────────────────────────────────────
const createBooking = async (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      service,
      appointment_date,
      time_slot,
      notes,
    } = req.body;

    // Validate required fields
    if (!customer_name || !customer_email || !customer_phone || !service || !appointment_date || !time_slot) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    // Normalize date to midnight UTC
    const bookingDate = new Date(appointment_date);
    bookingDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      return res.status(400).json({
        success: false,
        message: "You cannot book an appointment for a past date.",
      });
    }

    // Auto-assign barber (returns null if slot is full)
    const assignedBarber = await Booking.assignBarber(bookingDate, time_slot);

    if (!assignedBarber) {
      return res.status(409).json({
        success: false,
        message: `The ${time_slot} slot on ${bookingDate.toDateString()} is fully booked (4/4 barbers assigned). Please choose a different time.`,
      });
    }

    // Create the booking
    const booking = await Booking.create({
      customer_name: customer_name.trim(),
      customer_email: customer_email.trim().toLowerCase(),
      customer_phone: customer_phone.trim(),
      service: service.trim(),
      barber: assignedBarber,
      appointment_date: bookingDate,
      time_slot: time_slot.trim(),
      notes: notes || "",
      status: "pending",
      user_ref: req.user ? req.user._id : null,
    });

    res.status(201).json({
      success: true,
      message: `Appointment booked! ${assignedBarber} will attend you.`,
      data: { booking },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    console.error("Booking error:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

// ─────────────────────────────────────────────────
// GET /api/bookings/my — Get bookings for logged-in user
// ─────────────────────────────────────────────────
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user_ref: req.user._id })
      .sort({ appointment_date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: { bookings },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────────
// GET /api/bookings/slots?date=YYYY-MM-DD
// Returns availability for each time slot
// ─────────────────────────────────────────────────
const getSlotAvailability = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, message: "Please provide a date." });
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Get all bookings for that date
    const existingBookings = await Booking.find({
      appointment_date: bookingDate,
    }).select("time_slot barber");

    // Build slot availability map
    const slotMap = {};
    for (const slot of TIME_SLOTS) {
      const slotBookings = existingBookings.filter((b) => b.time_slot === slot);
      slotMap[slot] = {
        booked: slotBookings.length,
        available: 4 - slotBookings.length,
        isFull: slotBookings.length >= 4,
      };
    }

    res.status(200).json({
      success: true,
      data: { date, slots: slotMap },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────────
// GET /api/admin/bookings — All bookings (Owner only)
// ─────────────────────────────────────────────────
const getAllBookings = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 50 } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      filter.appointment_date = d;
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(filter);

    const bookings = await Booking.find(filter)
      .sort({ appointment_date: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      data: { bookings },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────────
// GET /api/admin/stats — Dashboard stats (Owner only)
// ─────────────────────────────────────────────────
const getAdminStats = async (req, res) => {
  try {
    const total     = await Booking.countDocuments();
    const pending   = await Booking.countDocuments({ status: "pending" });
    const completed = await Booking.countDocuments({ status: "completed" });

    // Bookings per barber
    const barberStats = await Booking.aggregate([
      { $group: { _id: "$barber", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Last 7 days bookings trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyTrend = await Booking.aggregate([
      { $match: { appointment_date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$appointment_date" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        completed,
        barberStats,
        dailyTrend,
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─────────────────────────────────────────────────
// PUT /api/booking/:id/status — Mark as completed (Owner only)
// ─────────────────────────────────────────────────
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "completed"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found." });
    }

    res.status(200).json({
      success: true,
      message: `Booking marked as "${status}".`,
      data: { booking },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getSlotAvailability,
  getAllBookings,
  getAdminStats,
  updateBookingStatus,
  TIME_SLOTS,
};

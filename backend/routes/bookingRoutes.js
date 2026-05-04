// routes/bookingRoutes.js
const express = require("express");
const router  = express.Router();
const {
  createBooking,
  getMyBookings,
  getSlotAvailability,
  getAllBookings,
  getAdminStats,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect, ownerOnly } = require("../middleware/auth");

// Public
router.get("/slots",                       getSlotAvailability);

// User (authenticated)
router.post("/",                            protect, createBooking);
router.get("/my",                           protect, getMyBookings);

// Owner/Admin
router.get("/admin/bookings",               protect, ownerOnly, getAllBookings);
router.get("/admin/stats",                  protect, ownerOnly, getAdminStats);
router.put("/:id/status",                   protect, ownerOnly, updateBookingStatus);

module.exports = router;

// server.js — Royal Edge Unisex Salon API
const express   = require("express");
const cors      = require("cors");
const dotenv    = require("dotenv");

dotenv.config();

const connectDB     = require("./config/db");
const authRoutes    = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app  = express();
const PORT = process.env.PORT || 5000;

connectDB();

// ── CORS ──────────────────────────────────────────
const allowedOrigins = process.env.NODE_ENV === "production"
  ? [process.env.FRONTEND_URL]
  : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────
app.use("/api/auth",     authRoutes);
app.use("/api/bookings", bookingRoutes);

// ── Health check ──────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "✦ Royal Edge Salon API v2.0 is running",
    endpoints: {
      auth:           "/api/auth",
      bookings:       "/api/bookings",
      slots:          "/api/bookings/slots?date=YYYY-MM-DD",
      myBookings:     "/api/bookings/my",
      adminStats:     "/api/bookings/admin/stats",
      adminBookings:  "/api/bookings/admin/bookings",
    },
  });
});

// ── 404 ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// ── Global error handler ──────────────────────────
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Something went wrong on the server.",
  });
});

app.listen(PORT, () => {
  console.log("");
  console.log("✦ ─────────────────────────────────── ✦");
  console.log("   Royal Edge Salon — Backend v2.0");
  console.log(`   Running at: http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("✦ ─────────────────────────────────── ✦");
  console.log("");
});

module.exports = app;

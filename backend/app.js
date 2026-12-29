const express = require("express");
const cors = require("cors");

const requestLogger = require("./utils/logger");
const authRoutes = require("./api/auth/auth.route");

// Import centralized routes
const routes = require("./routes/index");
const billingRoutes = require("./api/patient/billing/billing.routes");
const notificationRoutes = require("./api/patient/notifications/notification.routes");
const appointmentRoutes = require("./api/patient/appointment/appointment.route");
const apiRoutes = require("./routes");

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
app.use(requestLogger);

// API routes
app.use("/api", apiRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Telemedicine API is running",
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message:
      err.status && err.status < 500
        ? err.message
        : "Internal server error",
  });
});

module.exports = app;
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Import database connection
require("./DB/Conn");

// Import routes
const authRoutes = require("./routes/authRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const adminRoutes = require("./routes/adminRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const contentRoutes = require("./routes/contentRoutes");

// Import services
const cronService = require("./services/cronService");

const app = express();

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(cors());

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api", authRoutes);
app.use("/api", challengeRoutes);
app.use("/api", subscriptionRoutes);
app.use("/api", adminRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", leaderboardRoutes);
app.use("/api", contentRoutes);

// Legacy route compatibility (for existing frontend)
app.use("/", authRoutes);
app.use("/", challengeRoutes);
app.use("/", subscriptionRoutes);
app.use("/", adminRoutes);
app.use("/", analyticsRoutes);
app.use("/", leaderboardRoutes);
app.use("/", contentRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : "Something went wrong"
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Start cron jobs
cronService.startCronJobs();

module.exports = app;



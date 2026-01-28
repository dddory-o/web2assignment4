const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const measurementsRoutes = require("./routes/measurements");

const app = express();
app.use(express.json());

// static files: public/app.js, public/style.css
app.use(express.static("public"));

// main page: views/index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// API routes
app.use("/api/measurements", measurementsRoutes);

const MONGO_URI = process.env.MONGO_URI; 

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    app.listen(PORT, () => console.log(`🚀 Server running: http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });
const PORT = process.env.PORT || 3000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running: http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const urlRoutes = require("./routes/urlRoutes");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Serve frontend (static files)
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/", urlRoutes);

// MongoDB connection
// - Set MONGO_URI to use your own cluster/DB.
// - Defaults to local MongoDB.
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/urlshortener";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });


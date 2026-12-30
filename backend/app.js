
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import imageRoutes from "./routes/imageRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

// Middleware
app.use(express.json({ limit: "10kb" }));

app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Image Generator Backend is Running!",
    status: "OK",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// User Management Routes
app.use("/api/users", userRoutes);

app.use("/api/images", imageRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorMiddleware);

export default app;

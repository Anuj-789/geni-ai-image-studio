import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerUser,
  verifyEmail,
  resendVerificationCode,
  loginUser,
  getCurrentUser,
  logoutUser,
   forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";


const router = express.Router();

// Registration limit
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try later.",
  },
});

// Verification limit
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many verification attempts. Please try later.",
  },
});

// Resend limit
const resendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many resend requests. Please try later.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Forgot password limit
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again later.",
  },
});

// Reset password limit
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again later.",
  },
});


// Routes
router.post("/register", registerLimiter, registerUser);

router.post("/verify-email", verifyLimiter, verifyEmail);

router.post("/resend-code", resendLimiter, resendVerificationCode);

router.post("/login", loginLimiter, loginUser);

router.get("/me", authMiddleware, getCurrentUser);

// Logout
router.post("/logout", authMiddleware, logoutUser);


// Forgot Password
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

// Reset Password
router.post("/reset-password", resetPasswordLimiter, resetPassword);

export default router;
import bcrypt from "bcryptjs";
import User from "../models/User.js";

import {
  validateRegisterInput,
  validateEmail,
} from "../validators/authValidator.js";

import {
  generateVerificationCode,
  hashVerificationCode,
  compareVerificationCode,
} from "../utils/generateVerificationCode.js";

import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../services/emailService.js";

import { generateToken } from "../utils/generateToken.js";

import { successResponse, errorResponse } from "../utils/apiResponse.js";

// OTP Configuration
const OTP_EXPIRY = Number(process.env.OTP_EXPIRES_MINUTES || 5) * 60 * 1000;

const RESEND_DELAY = Number(process.env.OTP_RESEND_SECONDS || 60) * 1000;

// EMAIL ERROR LOGGER
const logEmailError = (error, context) => {
  console.error(`========== ${context} EMAIL ERROR ==========`);

  console.error("Message:", error.message);
  console.error("Code:", error.code);
  console.error("Command:", error.command);
  console.error("Response:", error.response);
  console.error("Response Code:", error.responseCode);

  console.error("============================================");
};

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate registration input
    const validation = validateRegisterInput({
      name,
      email,
      password,
    });

    if (!validation.isValid) {
      return errorResponse(
        res,
        "Please provide valid registration details",
        400,
        validation.errors,
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return errorResponse(
        res,
        "An account with this email already exists",
        409,
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate verification code
    const verificationCode = generateVerificationCode();

    const verificationHash = hashVerificationCode(verificationCode);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,

      isEmailVerified: false,

      emailVerificationCodeHash: verificationHash,

      emailVerificationExpiresAt: new Date(Date.now() + OTP_EXPIRY),

      emailVerificationAttempts: 0,

      emailVerificationResendAfter: new Date(Date.now() + RESEND_DELAY),
    });

    // Send verification email
    try {
      await sendVerificationEmail(user.email, user.name, verificationCode);
    } catch (emailError) {
      logEmailError(emailError, "REGISTRATION");

      // Delete account only if email delivery fails
      await User.deleteOne({
        _id: user._id,
        isEmailVerified: false,
      });

      return errorResponse(
        res,
        "Unable to send verification email. Please try again later.",
        503,
      );
    }

    return successResponse(
      res,
      "Registration successful. Please verify your email.",
      {
        userId: user._id,
        email: user.email,
        isEmailVerified: false,
      },
      201,
    );
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(res, "Email is already registered", 409);
    }

    console.error("Registration Error:", error.message);

    return errorResponse(res, "Registration failed", 500);
  }
};

// VERIFY EMAIL
export const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    // Validate input
    if (
      !validateEmail(email) ||
      typeof code !== "string" ||
      !/^[A-Za-z0-9]{8}$/.test(code)
    ) {
      return errorResponse(
        res,
        "Valid email and 8-character verification code are required",
        400,
      );
    }

    // Find user
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+emailVerificationCodeHash " +
        "+emailVerificationExpiresAt " +
        "+emailVerificationAttempts",
    );

    if (!user) {
      return errorResponse(res, "Invalid verification request", 400);
    }

    if (user.isEmailVerified) {
      return errorResponse(res, "Email is already verified", 400);
    }

    if (!user.emailVerificationCodeHash || !user.emailVerificationExpiresAt) {
      return errorResponse(res, "Please request a new verification code", 400);
    }

    if (user.emailVerificationExpiresAt < new Date()) {
      return errorResponse(res, "Verification code has expired", 400);
    }

    if (user.emailVerificationAttempts >= 5) {
      return errorResponse(
        res,
        "Maximum verification attempts reached. Request a new code.",
        429,
      );
    }

    // Increment attempts
    user.emailVerificationAttempts += 1;

    const isValid = compareVerificationCode(
      code,
      user.emailVerificationCodeHash,
    );

    if (!isValid) {
      await user.save();

      return errorResponse(res, "Incorrect verification code", 400);
    }

    // Verify account
    user.isEmailVerified = true;

    user.emailVerificationCodeHash = undefined;
    user.emailVerificationExpiresAt = undefined;
    user.emailVerificationAttempts = 0;
    user.emailVerificationResendAfter = undefined;

    await user.save();

    return successResponse(
      res,
      "Email verified successfully. You can now login.",
      {
        userId: user._id,
        email: user.email,
        isEmailVerified: true,
      },
    );
  } catch (error) {
    console.error("Email Verification Error:", error.message);

    return errorResponse(res, "Email verification failed", 500);
  }
};

// RESEND VERIFICATION CODE
export const resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!validateEmail(email)) {
      return errorResponse(res, "Please enter a valid email", 400);
    }

    // Find user
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+emailVerificationCodeHash " +
        "+emailVerificationExpiresAt " +
        "+emailVerificationResendAfter",
    );

    if (!user || user.isEmailVerified) {
      return errorResponse(res, "Unable to process verification request", 400);
    }

    // Check resend cooldown
    if (
      user.emailVerificationResendAfter &&
      user.emailVerificationResendAfter > new Date()
    ) {
      return errorResponse(
        res,
        "Please wait before requesting another code",
        429,
      );
    }

    // Generate new verification code
    const verificationCode = generateVerificationCode();

    const verificationHash = hashVerificationCode(verificationCode);

    // Store new code
    user.emailVerificationCodeHash = verificationHash;

    user.emailVerificationExpiresAt = new Date(Date.now() + OTP_EXPIRY);

    user.emailVerificationAttempts = 0;

    user.emailVerificationResendAfter = new Date(Date.now() + RESEND_DELAY);

    await user.save();

    // Send email
    try {
      await sendVerificationEmail(user.email, user.name, verificationCode);
    } catch (emailError) {
      logEmailError(emailError, "RESEND");

      // IMPORTANT:
      // Do not delete an existing user during resend failure.
      return errorResponse(
        res,
        "Unable to send verification email. Please try again later.",
        503,
      );
    }

    return successResponse(
      res,
      "A new verification code has been sent to your email",
    );
  } catch (error) {
    console.error("Resend Code Error:", error.message);

    return errorResponse(res, "Unable to resend verification code", 500);
  }
};

// LOGIN USER
// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (
      !validateEmail(email) ||
      typeof password !== "string" ||
      !password.trim()
    ) {
      return errorResponse(
        res,
        "Please provide a valid email and password",
        400
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    // Generic credentials error
    if (!user) {
      return errorResponse(
        res,
        "Invalid email or password",
        401
      );
    }

    // Check email verification
    if (!user.isEmailVerified) {
      return errorResponse(
        res,
        "Please verify your email before logging in",
        403
      );
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return errorResponse(
        res,
        "Invalid email or password",
        401
      );
    }

    // Check blocked account after password verification
    if (user.isBlocked) {
      return errorResponse(
        res,
        "Your account has been blocked. Please contact support.",
        403
      );
    }

    // Generate JWT
    const token = generateToken(
      user._id,
      user.tokenVersion
    );

    return successResponse(
      res,
      "Login successful",
      {
        user: {
          userId: user._id,
          name: user.name,
          email: user.email,
          isEmailVerified: user.isEmailVerified,
        },
        token,
        tokenType: "Bearer",
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );
  } catch (error) {
    console.error("Login Error:", error.message);

    return errorResponse(
      res,
      "Login failed. Please try again later.",
      500
    );
  }
};

// GET LOGGED-IN USER
export const getCurrentUser = async (req, res) => {
  try {
    return successResponse(res, "User profile fetched successfully", {
      user: req.user,
    });
  } catch (error) {
    console.error("Get Current User Error:", error.message);

    return errorResponse(res, "Unable to fetch user profile", 500);
  }
};

// LOGOUT USER
export const logoutUser = async (req, res) => {
  try {
    // Increment token version to invalidate existing token
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      {
        $inc: { tokenVersion: 1 },
      },
      {
        new: true,
      },
    );

    if (!user) {
      return errorResponse(res, "User account not found", 404);
    }

    return successResponse(res, "Logout successful");
  } catch (error) {
    console.error("Logout Error:", error.message);

    return errorResponse(res, "Logout failed. Please try again later.", 500);
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!validateEmail(email)) {
      return errorResponse(res, "Please enter a valid email", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find verified user
    const user = await User.findOne({
      email: normalizedEmail,
      isEmailVerified: true,
    });

    // Generic response to prevent email enumeration
    const genericMessage =
      "If an account exists with this email, a password reset code has been sent.";

    if (!user) {
      return successResponse(res, genericMessage);
    }

    // Generate reset code
    const resetCode = generateVerificationCode();

    const resetCodeHash = hashVerificationCode(resetCode);

    // Store reset code and expiry
    user.passwordResetCodeHash = resetCodeHash;

    user.passwordResetExpiresAt = new Date(Date.now() + OTP_EXPIRY);

    user.passwordResetAttempts = 0;

    await user.save();

    // Send password reset email
    try {
      await sendPasswordResetEmail(user.email, user.name, resetCode);
    } catch (emailError) {
      logEmailError(emailError, "PASSWORD RESET");

      // Clear reset data if email delivery fails
      user.passwordResetCodeHash = undefined;
      user.passwordResetExpiresAt = undefined;
      user.passwordResetAttempts = 0;

      await user.save();

      return errorResponse(
        res,
        "Unable to send password reset email. Please try again later.",
        503,
      );
    }

    return successResponse(res, genericMessage);
  } catch (error) {
    console.error("Forgot Password Error:", error.message);

    return errorResponse(res, "Unable to process password reset request", 500);
  }
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    // Validate email and reset code
    if (
      !validateEmail(email) ||
      typeof code !== "string" ||
      !/^[A-Za-z0-9]{8}$/.test(code)
    ) {
      return errorResponse(
        res,
        "Valid email and 8-character reset code are required",
        400,
      );
    }

    // Validate new password
    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 72 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return errorResponse(
        res,
        "Password must be 8-72 characters and contain uppercase, lowercase and a number",
        400,
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and retrieve hidden reset fields
    const user = await User.findOne({
      email: normalizedEmail,
      isEmailVerified: true,
    }).select(
      "+passwordResetCodeHash " +
        "+passwordResetExpiresAt " +
        "+passwordResetAttempts",
    );

    if (!user) {
      return errorResponse(
        res,
        "Invalid or expired password reset request",
        400,
      );
    }

    // Check reset code availability
    if (!user.passwordResetCodeHash || !user.passwordResetExpiresAt) {
      return errorResponse(
        res,
        "Invalid or expired password reset request",
        400,
      );
    }

    // Check expiry
    if (user.passwordResetExpiresAt < new Date()) {
      user.passwordResetCodeHash = undefined;
      user.passwordResetExpiresAt = undefined;
      user.passwordResetAttempts = 0;

      await user.save();

      return errorResponse(
        res,
        "Password reset code has expired. Please request a new code.",
        400,
      );
    }

    // Check maximum attempts
    if (user.passwordResetAttempts >= 5) {
      return errorResponse(
        res,
        "Maximum reset attempts reached. Please request a new code.",
        429,
      );
    }

    // Increment attempts
    user.passwordResetAttempts += 1;

    // Verify reset code
    const isValid = compareVerificationCode(code, user.passwordResetCodeHash);

    if (!isValid) {
      await user.save();

      return errorResponse(res, "Incorrect password reset code", 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    user.password = hashedPassword;

    // Update password security fields
    user.passwordChangedAt = new Date();

    // Invalidate all existing JWT tokens
    user.tokenVersion += 1;

    // Clear reset code data
    user.passwordResetCodeHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.passwordResetAttempts = 0;

    await user.save();

    return successResponse(
      res,
      "Password reset successful. Please login with your new password.",
    );
  } catch (error) {
    console.error("Reset Password Error:", error.message);

    return errorResponse(
      res,
      "Unable to reset password. Please try again later.",
      500,
    );
  }
};

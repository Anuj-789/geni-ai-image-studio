import jwt from "jsonwebtoken";
import User from "../models/User.js";

import { errorResponse } from "../utils/apiResponse.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errorResponse(
        res,
        "Authentication required. Please login.",
        401
      );
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return errorResponse(
        res,
        "Invalid authentication token",
        401
      );
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return errorResponse(
        res,
        "User account not found",
        401
      );
    }

    // Check token version
    if (decoded.tokenVersion !== user.tokenVersion) {
      return errorResponse(
        res,
        "Session expired. Please login again.",
        401
      );
    }

    // Check blocked account
    if (user.isBlocked) {
      return errorResponse(
        res,
        "Your account has been blocked. Please contact support.",
        403
      );
    }

    // Block unverified accounts
    if (!user.isEmailVerified) {
      return errorResponse(
        res,
        "Please verify your email first",
        403
      );
    }

    // Attach authenticated user details
    req.user = {
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return errorResponse(
        res,
        "Authentication token has expired. Please login again.",
        401
      );
    }

    if (error.name === "JsonWebTokenError") {
      return errorResponse(
        res,
        "Invalid authentication token",
        401
      );
    }

    console.error(
      "Authentication Middleware Error:",
      error.message
    );

    return errorResponse(
      res,
      "Authentication failed",
      500
    );
  }
};

export default authMiddleware;
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  getUsageConfig,
  updateUsageConfig,
} from "../controllers/adminController.js";

import {
  getAdminDashboardStats,
} from "../controllers/adminDashboardController.js";

import {
  getAllUsers,
  getUserDetails,
  blockUser,
  unblockUser,
} from "../controllers/adminUserController.js";

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

// Dashboard
router.get("/dashboard/stats", getAdminDashboardStats);

// User Management
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserDetails);

// User Account Actions
router.patch("/users/:userId/block", blockUser);
router.patch("/users/:userId/unblock", unblockUser);

// Usage Configuration
router.get("/usage-config", getUsageConfig);
router.patch("/usage-config", updateUsageConfig);

export default router;
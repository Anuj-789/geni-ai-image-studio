
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  getUserProfile,
  updateUserProfile,
  uploadUserProfilePhoto,
  removeUserProfilePhoto,
    changePassword,
} from "../controllers/userController.js";

const router = express.Router();

// All user routes require authentication
router.use(authMiddleware);

// Get Profile
router.get("/profile", getUserProfile);

// Update Profile
router.put("/profile", updateUserProfile);

// Upload / Replace Profile Photo
router.post(
  "/profile/photo",
  upload.single("profileImage"),
  uploadUserProfilePhoto
);

// Remove Profile Photo
router.delete(
  "/profile/photo",
  removeUserProfilePhoto
);

// Change Password
router.patch(
  "/change-password",
  changePassword
);

export default router;

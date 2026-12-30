
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  textToImage,
  exploreStyles,
  getImageStyles,
  getMyImages,
  getImageById,
  deleteImage,
  toggleFavorite,
  getFavoriteImages,
  getRecentImages,
  getImageHistory,
  getMyGenerationUsage,
  regenerateImage,
} from "../controllers/imageController.js";

import {
  getAdminUsageConfig,
  updateAdminUsageConfig,
} from "../controllers/adminUsageController.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Styles
router.get("/styles", getImageStyles);

// Generation
router.post("/text-to-image", textToImage);
router.post("/explore-styles", exploreStyles);

// User usage
router.get("/usage", getMyGenerationUsage);

// Admin-only usage configuration
router.get(
  "/admin/usage-config",
  adminMiddleware,
  getAdminUsageConfig
);

router.patch(
  "/admin/usage-config",
  adminMiddleware,
  updateAdminUsageConfig
);

// Gallery
router.get("/my-images", getMyImages);
router.get("/recent", getRecentImages);
router.get("/favorites", getFavoriteImages);

// Favorite management
router.patch("/:imageId/favorite", toggleFavorite);

// Regenerate image
router.post("/:imageId/regenerate", regenerateImage);

// Image version history
router.get("/:imageId/history", getImageHistory);

// Single image
router.get("/:imageId", getImageById);

// Delete image
router.delete("/:imageId", deleteImage);

export default router;
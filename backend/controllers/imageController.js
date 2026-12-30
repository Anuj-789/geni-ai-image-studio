
import mongoose from "mongoose";

import Image from "../models/Image.js";

import aiProviderManager from "../services/ai/aiProviderManager.js";

import contentModerationService from "../services/moderation/contentModerationService.js";

import {
  validateImageInput,
  buildEnhancedPrompt,
} from "../validators/imageValidator.js";

import imageStyles from "../config/imageStyles.js";

import {
  uploadGeneratedImage,
  deleteGeneratedImage,
} from "../services/generatedImageStorageService.js";

import {
  startGeneration,
  completeGeneration,
  cancelGeneration,
  getGenerationUsage,
} from "../services/generationUsageService.js";

// Get authenticated user ID
const getUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId;
};

// Check prompt safety before quota reservation
const ensurePromptIsSafe = async (prompt) => {
  const result = await contentModerationService.moderatePrompt(prompt);

  if (!result.safe) {
    const error = new Error(
      "Abe chutiye dekh ke propmt de....it violates our content safety guidelines. Please try a different prompt."
    );

    error.statusCode = 400;
    error.code = "UNSAFE_PROMPT";

    throw error;
  }

  return true;
};

// Common image generation + storage + database function
const generateAndSaveImage = async ({
  userId,
  prompt,
  style,
  aspectRatio,
  generationType,
  parentImageId = null,
  rootImageId = null,
  version = 1,
}) => {
  const enhancedPrompt = buildEnhancedPrompt(prompt, style);

  // Generate image using provider manager
  const result = await aiProviderManager.generateImage({
    prompt: enhancedPrompt,
    aspectRatio,
  });

  // Upload generated image to Supabase
  const uploadedImage = await uploadGeneratedImage({
    userId,
    buffer: result.buffer,
    contentType: result.contentType,
  });

  try {
    // Save image details in MongoDB
    const imageRecord = await Image.create({
      userId,
      prompt: prompt.trim(),
      enhancedPrompt,
      style: style || null,
      generationType,
      aspectRatio,
      imageUrl: uploadedImage.imageUrl,
      storagePath: uploadedImage.storagePath,
      contentType: result.contentType,
      fileSize: result.buffer.length,
      provider: result.provider,
      model: result.model,
      fallbackUsed: result.fallbackUsed,

      // Version tracking
      parentImageId,
      rootImageId,
      version,
    });

    return imageRecord;
  } catch (error) {
    // Remove uploaded image if database save fails
    try {
      await deleteGeneratedImage(uploadedImage.storagePath);
    } catch (cleanupError) {
      console.error("[Storage] Cleanup failed:", cleanupError.message);
    }

    throw error;
  }
};

// Generate image with quota, cooldown and concurrency control
const generateWithUsageControl = async ({
  userId,
  prompt,
  style,
  aspectRatio,
  generationType,
  parentImageId = null,
  rootImageId = null,
  version = 1,
}) => {
  // Quota reservation happens only after moderation succeeds
  const reservation = await startGeneration(userId);

  let image;

  try {
    image = await generateAndSaveImage({
      userId,
      prompt,
      style,
      aspectRatio,
      generationType,
      parentImageId,
      rootImageId,
      version,
    });
  } catch (error) {
    try {
      await cancelGeneration(reservation);
    } catch (rollbackError) {
      console.error("[Usage] Quota rollback failed:", rollbackError.message);
    }

    throw error;
  }

  // Image is already saved successfully.
  // Do not rollback quota if completion bookkeeping fails.
  try {
    await completeGeneration(reservation);
  } catch (error) {
    console.error("[Usage] Completion update failed:", error.message);
  }

  return image;
};

// Format image response without exposing provider details
const formatImageResponse = (image) => ({
  id: image._id,
  prompt: image.prompt,
  enhancedPrompt: image.enhancedPrompt,
  style: image.style,
  generationType: image.generationType,
  aspectRatio: image.aspectRatio,
  imageUrl: image.imageUrl,
  contentType: image.contentType,
  fileSize: image.fileSize,
  isFavorite: image.isFavorite,
  parentImageId: image.parentImageId,
  rootImageId: image.rootImageId,
  version: image.version,
  createdAt: image.createdAt,
  updatedAt: image.updatedAt,
});

// Text to Image
const textToImage = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { prompt, style, aspectRatio = "1:1" } = req.body;

    const validationError = validateImageInput({
      prompt,
      style,
      aspectRatio,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Content moderation BEFORE quota reservation
    await ensurePromptIsSafe(prompt);

    const image = await generateWithUsageControl({
      userId,
      prompt,
      style,
      aspectRatio,
      generationType: "text-to-image",
    });

    return res.status(201).json({
      success: true,
      message: "Image generated and saved successfully.",
      data: formatImageResponse(image),
    });
  } catch (error) {
    next(error);
  }
};

// Explore Styles
const exploreStyles = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { prompt, style, aspectRatio = "1:1" } = req.body;

    const validationError = validateImageInput({
      prompt,
      style,
      aspectRatio,
      requireStyle: true,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Content moderation BEFORE quota reservation
    await ensurePromptIsSafe(prompt);

    const image = await generateWithUsageControl({
      userId,
      prompt,
      style,
      aspectRatio,
      generationType: "explore-styles",
    });

    return res.status(201).json({
      success: true,
      message: "Styled image generated and saved successfully.",
      data: formatImageResponse(image),
    });
  } catch (error) {
    next(error);
  }
};

// Get Available Image Styles
const getImageStyles = async (req, res, next) => {
  try {
    const styles = Object.entries(imageStyles).map(([key, value]) => ({
      id: key,
      name: value.name,
    }));

    return res.status(200).json({
      success: true,
      count: styles.length,
      data: styles,
    });
  } catch (error) {
    next(error);
  }
};

// Get logged-in user's image gallery
const getMyImages = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );

    const skip = (page - 1) * limit;

    const [images, totalImages] = await Promise.all([
      Image.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Image.countDocuments({ userId }),
    ]);

    return res.status(200).json({
      success: true,
      data: images.map(formatImageResponse),
      pagination: {
        totalImages,
        currentPage: page,
        totalPages: Math.ceil(totalImages / limit),
        limit,
        hasNextPage: page * limit < totalImages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get one image by ID
const getImageById = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { imageId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    const image = await Image.findOne({
      _id: imageId,
      userId,
    }).lean();

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: formatImageResponse(image),
    });
  } catch (error) {
    next(error);
  }
};

// Delete one image
const deleteImage = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { imageId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    const image = await Image.findOne({
      _id: imageId,
      userId,
    });

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    // Delete image from Supabase first
    await deleteGeneratedImage(image.storagePath);

    // Delete database record
    await Image.deleteOne({
      _id: image._id,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Toggle image favorite status
const toggleFavorite = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { imageId } = req.params;
    const { isFavorite } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    if (typeof isFavorite !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isFavorite must be true or false.",
      });
    }

    const image = await Image.findOneAndUpdate(
      {
        _id: imageId,
        userId,
      },
      {
        $set: { isFavorite },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isFavorite
        ? "Image added to favorites."
        : "Image removed from favorites.",
      data: formatImageResponse(image),
    });
  } catch (error) {
    next(error);
  }
};

// Get user's favorite images
const getFavoriteImages = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );

    const skip = (page - 1) * limit;

    const [images, totalImages] = await Promise.all([
      Image.find({ userId, isFavorite: true })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Image.countDocuments({
        userId,
        isFavorite: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: images.map(formatImageResponse),
      pagination: {
        totalImages,
        currentPage: page,
        totalPages: Math.ceil(totalImages / limit),
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get user's recently generated images
const getRecentImages = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const images = await Image.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: images.length,
      data: images.map(formatImageResponse),
    });
  } catch (error) {
    next(error);
  }
};

// Get all versions belonging to an image
const getImageHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { imageId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    const image = await Image.findOne({
      _id: imageId,
      userId,
    }).lean();

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    const rootImageId = image.rootImageId || image._id;

    const history = await Image.find({
      userId,
      $or: [{ _id: rootImageId }, { rootImageId }],
    })
      .sort({ version: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: history.length,
      rootImageId,
      data: history.map(formatImageResponse),
    });
  } catch (error) {
    next(error);
  }
};

// Get current user's generation usage
const getMyGenerationUsage = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const usage = await getGenerationUsage(userId);

    return res.status(200).json({
      success: true,
      data: usage,
    });
  } catch (error) {
    next(error);
  }
};

// Regenerate an existing image
const regenerateImage = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { imageId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!mongoose.isValidObjectId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    // Find source image belonging to logged-in user
    const sourceImage = await Image.findOne({
      _id: imageId,
      userId,
    }).lean();

    if (!sourceImage) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    // Re-moderate the original prompt before quota reservation
    await ensurePromptIsSafe(sourceImage.prompt);

    // Find original root of this version chain
    const rootImageId = sourceImage.rootImageId || sourceImage._id;

    // Find latest version in this image history
    const latestImage = await Image.findOne({
      userId,
      $or: [{ _id: rootImageId }, { rootImageId }],
    })
      .sort({ version: -1, createdAt: -1 })
      .lean();

    const nextVersion = (latestImage?.version || 1) + 1;

    // Generate new image with usage control
    const image = await generateWithUsageControl({
      userId,
      prompt: sourceImage.prompt,
      style: sourceImage.style,
      aspectRatio: sourceImage.aspectRatio,
      generationType: sourceImage.generationType,
      parentImageId: sourceImage._id,
      rootImageId,
      version: nextVersion,
    });

    return res.status(201).json({
      success: true,
      message: "Image regenerated successfully.",
      data: formatImageResponse(image),
    });
  } catch (error) {
    next(error);
  }
};

export {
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
};

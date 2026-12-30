
import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    // Image owner
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Original user prompt
    prompt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    // Enhanced prompt sent to AI provider
    enhancedPrompt: {
      type: String,
      required: true,
      trim: true,
    },

    // Selected image style
    style: {
      type: String,
      enum: [
        "realistic",
        "anime",
        "3d-art",
        "cartoon",
        "cyberpunk",
        "fantasy",
        "watercolor",
        "cinematic",
        "oil-painting",
        "minimalist",
        null,
      ],
      default: null,
    },

    // Image generation feature
    generationType: {
      type: String,
      enum: ["text-to-image", "explore-styles"],
      required: true,
      index: true,
    },

    // Requested aspect ratio
    aspectRatio: {
      type: String,
      enum: ["1:1"],
      default: "1:1",
    },

    // Supabase public image URL
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },

    // Supabase storage object path
    storagePath: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    // Image MIME type
    contentType: {
      type: String,
      enum: ["image/jpeg", "image/png", "image/webp"],
      required: true,
    },

    // Image size in bytes
    fileSize: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Actual AI provider used
    provider: {
      type: String,
      required: true,
    },

    // Actual AI model used
    model: {
      type: String,
      required: true,
    },

    // Whether fallback provider was used
    fallbackUsed: {
      type: Boolean,
      default: false,
    },

    // Favorite status
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Previous image reference for future editing
    parentImageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Image",
      default: null,
    },

    // Original image in a version chain
    rootImageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Image",
      default: null,
    },

    // Image version number
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// User gallery: newest images first
imageSchema.index({
  userId: 1,
  createdAt: -1,
});

// User favorites
imageSchema.index({
  userId: 1,
  isFavorite: 1,
  createdAt: -1,
});

// User image history by generation type
imageSchema.index({
  userId: 1,
  generationType: 1,
  createdAt: -1,
});

// Version history lookup
imageSchema.index({
  userId: 1,
  rootImageId: 1,
  version: 1,
});

const Image = mongoose.model("Image", imageSchema);

export default Image;

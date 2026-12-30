import mongoose from "mongoose";

const usageConfigSchema = new mongoose.Schema(
  {
    configKey: {
      type: String,
      required: true,
      unique: true,
      default: "global",
    },

    dailyLimit: {
      type: Number,
      required: true,
      default: 8,
      min: 1,
      max: 100,
    },

    cooldownSeconds: {
      type: Number,
      required: true,
      default: 30,
      min: 0,
      max: 3600,
    },

    maxConcurrentGenerations: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },

    lockDurationMinutes: {
      type: Number,
      default: 10,
      min: 1,
      max: 60,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const UsageConfig = mongoose.model("UsageConfig", usageConfigSchema);

export default UsageConfig;
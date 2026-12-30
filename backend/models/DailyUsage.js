
import mongoose from "mongoose";

const dailyUsageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dateKey: {
      type: String,
      required: true,
    },

    usedCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 8,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// One usage document per user per Indian calendar day
dailyUsageSchema.index(
  { userId: 1, dateKey: 1 },
  { unique: true }
);

const DailyUsage = mongoose.model(
  "DailyUsage",
  dailyUsageSchema
);

export default DailyUsage;

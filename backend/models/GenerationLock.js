
import mongoose from "mongoose";

const generationLockSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    generationId: {
      type: String,
      default: null,
    },

    lockedAt: {
      type: Date,
      default: null,
    },

    lockExpiresAt: {
      type: Date,
      default: null,
    },

    lastSuccessfulGenerationAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

generationLockSchema.index(
  { userId: 1 },
  { unique: true }
);

const GenerationLock = mongoose.model(
  "GenerationLock",
  generationLockSchema
);

export default GenerationLock;
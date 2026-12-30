
import { randomUUID } from "node:crypto";

import DailyUsage from "../models/DailyUsage.js";
import GenerationLock from "../models/GenerationLock.js";
import UsageConfig from "../models/UsageConfig.js";

import generationConfig from "../config/generationConfig.js";

// Get active usage configuration from MongoDB.
// Create default configuration automatically on first run.
const getActiveUsageConfig = async () => {
  const config = await UsageConfig.findOneAndUpdate(
    { configKey: "global" },
    {
      $setOnInsert: {
        dailyLimit: generationConfig.dailyLimit,
        cooldownSeconds: generationConfig.cooldownSeconds,
        maxConcurrentGenerations:
          generationConfig.maxConcurrentGenerations,
        lockDurationMinutes:
          generationConfig.lockDurationMinutes,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  ).lean();

  return {
    dailyLimit: config.dailyLimit,
    cooldownSeconds: config.cooldownSeconds,
    maxConcurrentGenerations:
      config.maxConcurrentGenerations,
    lockDurationMinutes: config.lockDurationMinutes,
    timezone: generationConfig.timezone,
  };
};

// Get current date in Asia/Kolkata
const getIndiaDateKey = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: generationConfig.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

// Ensure today's usage document exists
const ensureDailyUsage = async (userId, dateKey) => {
  try {
    await DailyUsage.updateOne(
      { userId, dateKey },
      {
        $setOnInsert: {
          userId,
          dateKey,
          usedCount: 0,
        },
      },
      { upsert: true }
    );
  } catch (error) {
    // Another simultaneous request may have created it.
    if (error.code !== 11000) {
      throw error;
    }
  }
};

// Acquire one generation lock per user
const acquireGenerationLock = async (userId, activeConfig) => {
  const now = new Date();
  const generationId = randomUUID();

  const lockExpiresAt = new Date(
    now.getTime() +
      activeConfig.lockDurationMinutes * 60 * 1000
  );

  const existingLock = await GenerationLock.findOneAndUpdate(
    {
      userId,
      $or: [
        { lockExpiresAt: { $lte: now } },
        { lockExpiresAt: null },
        { lockExpiresAt: { $exists: false } },
      ],
    },
    {
      $set: {
        generationId,
        lockedAt: now,
        lockExpiresAt,
      },
    },
    {
      new: true,
    }
  );

  if (existingLock) {
    return {
      userId,
      generationId,
      lastSuccessfulGenerationAt:
        existingLock.lastSuccessfulGenerationAt,
    };
  }

  try {
    const newLock = await GenerationLock.create({
      userId,
      generationId,
      lockedAt: now,
      lockExpiresAt,
      lastSuccessfulGenerationAt: null,
    });

    return {
      userId,
      generationId,
      lastSuccessfulGenerationAt:
        newLock.lastSuccessfulGenerationAt,
    };
  } catch (error) {
    if (error.code === 11000) {
      const lockError = new Error(
        "An image generation is already in progress. Please wait."
      );

      lockError.status = 409;
      lockError.code = "GENERATION_IN_PROGRESS";

      throw lockError;
    }

    throw error;
  }
};

// Release lock and optionally record successful generation
const releaseGenerationLock = async (
  reservation,
  successful = false
) => {
  const update = {
    $unset: {
      generationId: 1,
      lockedAt: 1,
      lockExpiresAt: 1,
    },
  };

  if (successful) {
    update.$set = {
      lastSuccessfulGenerationAt: new Date(),
    };
  }

  await GenerationLock.updateOne(
    {
      userId: reservation.userId,
      generationId: reservation.generationId,
    },
    update
  );
};

// Reserve one daily image quota
const reserveDailyQuota = async (
  userId,
  dateKey,
  activeConfig
) => {
  await ensureDailyUsage(userId, dateKey);

  const usage = await DailyUsage.findOneAndUpdate(
    {
      userId,
      dateKey,
      usedCount: {
        $lt: activeConfig.dailyLimit,
      },
    },
    {
      $inc: {
        usedCount: 1,
      },
    },
    {
      new: true,
    }
  );

  if (!usage) {
    const error = new Error(
      "You have reached your daily image generation limit."
    );

    error.status = 429;
    error.code = "DAILY_LIMIT_REACHED";

    throw error;
  }

  return usage;
};

// Start a generation reservation
const startGeneration = async (userId) => {
  const activeConfig = await getActiveUsageConfig();

  const reservation = await acquireGenerationLock(
    userId,
    activeConfig
  );

  try {
    const now = Date.now();

    if (reservation.lastSuccessfulGenerationAt) {
      const lastTime = new Date(
        reservation.lastSuccessfulGenerationAt
      ).getTime();

      const cooldownMs =
        activeConfig.cooldownSeconds * 1000;

      const elapsed = now - lastTime;

      if (elapsed < cooldownMs) {
        const remainingSeconds = Math.ceil(
          (cooldownMs - elapsed) / 1000
        );

        const error = new Error(
          `Please wait ${remainingSeconds} seconds before generating another image.`
        );

        error.status = 429;
        error.code = "GENERATION_COOLDOWN";
        error.retryAfter = remainingSeconds;

        throw error;
      }
    }

    const dateKey = getIndiaDateKey();

    await reserveDailyQuota(
      userId,
      dateKey,
      activeConfig
    );

    return {
      ...reservation,
      dateKey,
      quotaReserved: true,
    };
  } catch (error) {
    await releaseGenerationLock(reservation, false);
    throw error;
  }
};

// Successful generation: keep quota and start cooldown
const completeGeneration = async (reservation) => {
  await releaseGenerationLock(reservation, true);
};

// Failed generation: return quota and release lock
const cancelGeneration = async (reservation) => {
  try {
    if (reservation.quotaReserved) {
      await DailyUsage.updateOne(
        {
          userId: reservation.userId,
          dateKey: reservation.dateKey,
          usedCount: { $gt: 0 },
        },
        {
          $inc: {
            usedCount: -1,
          },
        }
      );
    }
  } finally {
    await releaseGenerationLock(reservation, false);
  }
};

// Get current user's usage
const getGenerationUsage = async (userId) => {
  const activeConfig = await getActiveUsageConfig();

  const dateKey = getIndiaDateKey();

  const usage = await DailyUsage.findOne({
    userId,
    dateKey,
  }).lean();

  const used = usage?.usedCount || 0;

  const remaining = Math.max(
    0,
    activeConfig.dailyLimit - used
  );

  const lock = await GenerationLock.findOne({
    userId,
  }).lean();

  let cooldownRemaining = 0;

  if (lock?.lastSuccessfulGenerationAt) {
    const elapsed =
      Date.now() -
      new Date(lock.lastSuccessfulGenerationAt).getTime();

    cooldownRemaining = Math.max(
      0,
      Math.ceil(
        (
          activeConfig.cooldownSeconds * 1000 -
          elapsed
        ) / 1000
      )
    );
  }

  const isGenerating = Boolean(
    lock?.generationId &&
    lock?.lockExpiresAt &&
    new Date(lock.lockExpiresAt).getTime() > Date.now()
  );

  return {
    date: dateKey,
    dailyLimit: activeConfig.dailyLimit,
    used,
    remaining,
    cooldownSeconds: activeConfig.cooldownSeconds,
    cooldownRemaining,
    isGenerating,
  };
};

export {
  startGeneration,
  completeGeneration,
  cancelGeneration,
  getGenerationUsage,
  getActiveUsageConfig,
};
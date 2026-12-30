
import UsageConfig from "../models/UsageConfig.js";

import {
  getActiveUsageConfig,
} from "../services/generationUsageService.js";

// Get current global usage configuration
const getAdminUsageConfig = async (req, res, next) => {
  try {
    const config = await getActiveUsageConfig();

    return res.status(200).json({
      success: true,
      message: "Usage configuration fetched successfully.",
      data: {
        dailyLimit: config.dailyLimit,
        cooldownSeconds: config.cooldownSeconds,
        maxConcurrentGenerations:
          config.maxConcurrentGenerations,
        lockDurationMinutes:
          config.lockDurationMinutes,
        timezone: config.timezone,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update global usage configuration
const updateAdminUsageConfig = async (req, res, next) => {
  try {
    const {
      dailyLimit,
      cooldownSeconds,
      lockDurationMinutes,
    } = req.body;

    const allowedFields = [
      "dailyLimit",
      "cooldownSeconds",
      "lockDurationMinutes",
    ];

    const receivedFields = Object.keys(req.body || {});

    if (receivedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one configuration field is required.",
      });
    }

    const invalidFields = receivedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported configuration fields: ${invalidFields.join(", ")}`,
      });
    }

    const updates = {};

    if (dailyLimit !== undefined) {
      if (
        !Number.isInteger(dailyLimit) ||
        dailyLimit < 1 ||
        dailyLimit > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "dailyLimit must be an integer between 1 and 100.",
        });
      }

      updates.dailyLimit = dailyLimit;
    }

    if (cooldownSeconds !== undefined) {
      if (
        !Number.isInteger(cooldownSeconds) ||
        cooldownSeconds < 0 ||
        cooldownSeconds > 3600
      ) {
        return res.status(400).json({
          success: false,
          message:
            "cooldownSeconds must be an integer between 0 and 3600.",
        });
      }

      updates.cooldownSeconds = cooldownSeconds;
    }

    if (lockDurationMinutes !== undefined) {
      if (
        !Number.isInteger(lockDurationMinutes) ||
        lockDurationMinutes < 1 ||
        lockDurationMinutes > 60
      ) {
        return res.status(400).json({
          success: false,
          message:
            "lockDurationMinutes must be an integer between 1 and 60.",
        });
      }

      updates.lockDurationMinutes = lockDurationMinutes;
    }

    // Ensure the global configuration exists
    await getActiveUsageConfig();

    const config = await UsageConfig.findOneAndUpdate(
      { configKey: "global" },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    return res.status(200).json({
      success: true,
      message: "Usage configuration updated successfully.",
      data: {
        dailyLimit: config.dailyLimit,
        cooldownSeconds: config.cooldownSeconds,
        maxConcurrentGenerations:
          config.maxConcurrentGenerations,
        lockDurationMinutes:
          config.lockDurationMinutes,
        updatedAt: config.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAdminUsageConfig,
  updateAdminUsageConfig,
};

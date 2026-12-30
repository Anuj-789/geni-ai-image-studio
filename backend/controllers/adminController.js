

import UsageConfig from "../models/UsageConfig.js";

// Get current usage configuration
const getUsageConfig = async (req, res, next) => {
  try {
    const config = await UsageConfig.findOne({
      configKey: "global",
    }).lean();

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Usage configuration not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        dailyLimit: config.dailyLimit,
        cooldownSeconds: config.cooldownSeconds,
        maxConcurrentGenerations:
          config.maxConcurrentGenerations,
        lockDurationMinutes: config.lockDurationMinutes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update usage configuration
const updateUsageConfig = async (req, res, next) => {
  try {
    const {
      dailyLimit,
      cooldownSeconds,
      lockDurationMinutes,
    } = req.body;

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
          message: "cooldownSeconds must be an integer between 0 and 3600.",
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
          message: "lockDurationMinutes must be an integer between 1 and 60.",
        });
      }

      updates.lockDurationMinutes = lockDurationMinutes;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid configuration field.",
      });
    }

    const config = await UsageConfig.findOneAndUpdate(
      { configKey: "global" },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Usage configuration not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Usage configuration updated successfully.",
      data: {
        dailyLimit: config.dailyLimit,
        cooldownSeconds: config.cooldownSeconds,
        maxConcurrentGenerations:
          config.maxConcurrentGenerations,
        lockDurationMinutes: config.lockDurationMinutes,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  getUsageConfig,
  updateUsageConfig,
};

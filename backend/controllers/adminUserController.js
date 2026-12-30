import mongoose from "mongoose";

import User from "../models/User.js";
import Image from "../models/Image.js";

// Get all users with search and pagination
const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(req.query.limit, 10) || 20
      )
    );

    const skip = (page - 1) * limit;
    const { search, status } = req.query;

    const filter = {};

    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        {
          name: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          email: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    if (status === "verified") {
      filter.isEmailVerified = true;
    } else if (status === "unverified") {
      filter.isEmailVerified = false;
    } else if (status && status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter.",
      });
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select(
          "name email role isEmailVerified isBlocked blockedAt bio profileImage createdAt"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const userIds = users.map((user) => user._id);

    const imageCounts = await Image.aggregate([
      {
        $match: {
          userId: {
            $in: userIds,
          },
        },
      },
      {
        $group: {
          _id: "$userId",
          totalImages: {
            $sum: 1,
          },
        },
      },
    ]);

    const imageCountMap = new Map(
      imageCounts.map((item) => [
        item._id.toString(),
        item.totalImages,
      ])
    );

    const formattedUsers = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      isBlocked: user.isBlocked,
      blockedAt: user.blockedAt,
      bio: user.bio,
      profileImage: user.profileImage,
      totalImages:
        imageCountMap.get(user._id.toString()) || 0,
      joinedAt: user.createdAt,
    }));

    return res.status(200).json({
      success: true,
      data: formattedUsers,
      pagination: {
        totalUsers,
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        limit,
        hasNextPage: page * limit < totalUsers,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single user's details
const getUserDetails = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(userId)
      .select(
        "name email role isEmailVerified isBlocked blockedAt bio profileImage createdAt updatedAt"
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const [
      totalImages,
      textToImageCount,
      exploreStylesCount,
      favoriteImages,
    ] = await Promise.all([
      Image.countDocuments({
        userId: user._id,
      }),

      Image.countDocuments({
        userId: user._id,
        generationType: "text-to-image",
      }),

      Image.countDocuments({
        userId: user._id,
        generationType: "explore-styles",
      }),

      Image.countDocuments({
        userId: user._id,
        isFavorite: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        isBlocked: user.isBlocked,
        blockedAt: user.blockedAt,
        bio: user.bio,
        profileImage: user.profileImage,
        joinedAt: user.createdAt,
        updatedAt: user.updatedAt,

        statistics: {
          totalImages,
          textToImageCount,
          exploreStylesCount,
          favoriteImages,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Block user account
const blockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // Find target account
    const targetUser = await User.findById(userId).select(
      "name email role isBlocked"
    );

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Admin accounts cannot be blocked
    if (targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be blocked.",
      });
    }

    if (targetUser.isBlocked) {
      return res.status(200).json({
        success: true,
        message: "User account is already blocked.",
        data: {
          userId: targetUser._id,
          isBlocked: true,
        },
      });
    }

    // Atomically block account and invalidate existing tokens
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "user",
        isBlocked: false,
      },
      {
        $set: {
          isBlocked: true,
          blockedAt: new Date(),
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email isBlocked blockedAt");

    if (!updatedUser) {
      return res.status(409).json({
        success: false,
        message: "User account could not be blocked. Please refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User account blocked successfully.",
      data: {
        userId: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isBlocked: updatedUser.isBlocked,
        blockedAt: updatedUser.blockedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Unblock user account
const unblockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const targetUser = await User.findById(userId).select(
      "name email role isBlocked"
    );

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts are not managed through user block actions.",
      });
    }

    if (!targetUser.isBlocked) {
      return res.status(200).json({
        success: true,
        message: "User account is already active.",
        data: {
          userId: targetUser._id,
          isBlocked: false,
        },
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "user",
        isBlocked: true,
      },
      {
        $set: {
          isBlocked: false,
          blockedAt: null,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email isBlocked blockedAt");

    if (!updatedUser) {
      return res.status(409).json({
        success: false,
        message: "User account could not be unblocked. Please refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User account unblocked successfully. The user can login again.",
      data: {
        userId: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isBlocked: updatedUser.isBlocked,
        blockedAt: updatedUser.blockedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  getAllUsers,
  getUserDetails,
  blockUser,
  unblockUser,
};
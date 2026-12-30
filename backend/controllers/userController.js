import User from "../models/User.js";
import bcrypt from "bcryptjs";

import {
  successResponse,
  errorResponse,
} from "../utils/apiResponse.js";

import {
  validateProfileUpdate,
} from "../validators/userValidator.js";

import {
  validatePassword,
} from "../validators/authValidator.js";

import {
  uploadProfileImage,
  deleteProfileImage,
  getProfileImagePath,
} from "../services/supabaseService.js";

import {
  compressImage,
} from "../services/imageCompressionService.js";


// GET USER PROFILE
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "name email bio profileImage isEmailVerified createdAt"
    );

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    return successResponse(
      res,
      "Profile fetched successfully",
      user
    );

  } catch (error) {
    console.error("Get Profile Error:", error.message);

    return errorResponse(
      res,
      "Unable to fetch profile",
      500
    );
  }
};


// UPDATE USER PROFILE
export const updateUserProfile = async (req, res) => {
  try {
    const { isValid, errors } = validateProfileUpdate(req.body);

    if (!isValid) {
      return errorResponse(
        res,
        "Profile validation failed",
        400,
        errors
      );
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Update only allowed fields
    if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
      user.name = req.body.name.trim();
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "bio")) {
      user.bio = req.body.bio.trim();
    }

    await user.save();

    const updatedProfile = await User.findById(user._id).select(
      "name email bio profileImage isEmailVerified createdAt"
    );

    return successResponse(
      res,
      "Profile updated successfully",
      updatedProfile
    );

  } catch (error) {
    console.error("Update Profile Error:", error.message);

    return errorResponse(
      res,
      "Unable to update profile",
      500
    );
  }
};


export const uploadUserProfilePhoto = async (req, res) => {
  let uploadedPath = null;

  try {
    if (!req.file) {
      return errorResponse(
        res,
        "Please select an image",
        400
      );
    }

    // Find authenticated user
    const user = await User.findById(req.user.userId);

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Compress original image
   let compressedImage;

try {
  compressedImage = await compressImage(req.file.buffer);
} catch (error) {
  console.error("Image Compression Error:", error.message);

  return errorResponse(
    res,
    error.message === "Unable to compress image below 2 MB"
      ? error.message
      : "Invalid, corrupted or unsupported image file",
    400
  );
}

    console.log(
      "Original Size:",
      req.file.size,
      "bytes"
    );

    console.log(
      "Compressed Size:",
      compressedImage.size,
      "bytes"
    );

    // Upload compressed image to Supabase
    const uploadedImage = await uploadProfileImage(
      compressedImage,
      user._id.toString()
    );

    uploadedPath = uploadedImage.filePath;

    // Store previous image URL
    const oldImage = user.profileImage;

    // Update MongoDB
    user.profileImage = uploadedImage.imageUrl;

    try {
      await user.save();
    } catch (error) {
      // Remove newly uploaded image if DB save fails
      await deleteProfileImage(uploadedPath).catch(
        (cleanupError) => {
          console.error(
            "New image cleanup failed:",
            cleanupError.message
          );
        }
      );

      throw error;
    }

    // Delete old image after successful DB update
    if (oldImage) {
      const oldPath = getProfileImagePath(
        oldImage,
        user._id.toString()
      );

      if (oldPath && oldPath !== uploadedPath) {
        await deleteProfileImage(oldPath).catch(
          (error) => {
            console.error(
              "Old image cleanup failed:",
              error.message
            );
          }
        );
      }
    }

    return successResponse(
      res,
      "Profile photo uploaded successfully",
      {
        profileImage: user.profileImage,
        format: compressedImage.format,
        size: compressedImage.size,
        sizeInKB: Number(
          (compressedImage.size / 1024).toFixed(2)
        ),
      }
    );

  } catch (error) {
    console.error(
      "Profile Photo Upload Error:",
      error.message
    );

    return errorResponse(
      res,
      error.message === "Unable to compress image below 2 MB"
        ? error.message
        : "Unable to upload profile photo",
      error.message === "Unable to compress image below 2 MB"
        ? 400
        : 500
    );
  }
};



export const removeUserProfilePhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    if (!user.profileImage) {
      return errorResponse(
        res,
        "No profile photo found",
        404
      );
    }

    const oldPath = getProfileImagePath(
      user.profileImage,
      user._id.toString()
    );

    // Do not remove another user's or an unknown file
    if (!oldPath) {
      return errorResponse(
        res,
        "Invalid profile image reference",
        400
      );
    }

    // Clear database reference first
    user.profileImage = "";

    await user.save();

    // Delete old file from Supabase
    try {
      await deleteProfileImage(oldPath);
    } catch (error) {
      console.error(
        "Supabase image cleanup failed:",
        error.message
      );

      return errorResponse(
        res,
        "Profile photo removed from account, but storage cleanup failed",
        500
      );
    }

    return successResponse(
      res,
      "Profile photo removed successfully",
      {
        profileImage: "",
      }
    );

  } catch (error) {
    console.error(
      "Profile Photo Delete Error:",
      error.message
    );

    return errorResponse(
      res,
      "Unable to remove profile photo",
      500
    );
  }
};



// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. Check required fields
    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      !newPassword
    ) {
      return errorResponse(
        res,
        "Current password and new password are required",
        400
      );
    }

    // 2. Validate new password
    if (!validatePassword(newPassword)) {
      return errorResponse(
        res,
        "New password must be 8-72 characters and contain uppercase, lowercase and a number",
        400
      );
    }

    // 3. Find authenticated user
    const user = await User.findById(
      req.user.userId
    ).select("+password");

    if (!user) {
      return errorResponse(
        res,
        "User not found",
        404
      );
    }

    // 4. Verify current password
    const isCurrentPasswordValid =
      await bcrypt.compare(
        currentPassword,
        user.password
      );

    if (!isCurrentPasswordValid) {
      return errorResponse(
        res,
        "Current password is incorrect",
        401
      );
    }

    // 5. Prevent using the same password
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return errorResponse(
        res,
        "New password must be different from current password",
        400
      );
    }

    // 6. Hash new password
    const hashedPassword = await bcrypt.hash(
      newPassword,
      12
    );

    user.password = hashedPassword;

    // 7. Update security fields
    user.passwordChangedAt = new Date();

    // Invalidate all existing JWT sessions
    user.tokenVersion += 1;

    // 8. Save changes
    await user.save();

    return successResponse(
      res,
      "Password changed successfully. Please login again with your new password."
    );

  } catch (error) {
    console.error(
      "Change Password Error:",
      error.message
    );

    return errorResponse(
      res,
      "Unable to change password",
      500
    );
  }
};

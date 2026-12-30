import supabase from "../config/supabase.js";
import { randomUUID } from "crypto";

const BUCKET_NAME = process.env.SUPABASE_BUCKET_NAME;

if (!BUCKET_NAME) {
  throw new Error("SUPABASE_BUCKET_NAME is missing");
}

// Upload compressed profile image
export const uploadProfileImage = async (file, userId) => {
  const filePath = `${userId}/${randomUUID()}.webp`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file.buffer, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return {
    imageUrl: data.publicUrl,
    filePath,
  };
};

// Delete profile image
export const deleteProfileImage = async (filePath) => {
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    throw error;
  }

  return true;
};

// Extract and validate storage path
export const getProfileImagePath = (imageUrl, userId) => {
  try {
    const url = new URL(imageUrl);

    const marker =
      `/storage/v1/object/public/${BUCKET_NAME}/`;

    const index = url.pathname.indexOf(marker);

    if (index === -1) {
      return null;
    }

    const path = decodeURIComponent(
      url.pathname.slice(index + marker.length)
    );

    if (
      !path.startsWith(`${userId}/`) ||
      path.includes("..")
    ) {
      return null;
    }

    return path;
  } catch {
    return null;
  }
};
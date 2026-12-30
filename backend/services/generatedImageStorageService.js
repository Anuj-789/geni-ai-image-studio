
import supabase from "../config/supabase.js";
import crypto from "node:crypto";

const BUCKET_NAME = process.env.SUPABASE_BUCKET_NAME;

const uploadGeneratedImage = async ({
  userId,
  buffer,
  contentType,
}) => {
  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = extensions[contentType];

  if (!extension) {
    throw new Error("Unsupported image format.");
  }

  const fileName = `${crypto.randomUUID()}.${extension}`;

  const storagePath = `generated-images/${userId}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data: publicData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path);

  return {
    imageUrl: publicData.publicUrl,
    storagePath: data.path,
  };
};

const deleteGeneratedImage = async (storagePath) => {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([storagePath]);

  if (error) {
    throw error;
  }

  return data;
};

export {
  uploadGeneratedImage,
  deleteGeneratedImage,
};

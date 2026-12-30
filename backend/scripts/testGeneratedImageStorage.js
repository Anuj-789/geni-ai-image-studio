
import "dotenv/config";
import fs from "node:fs";

import {
  uploadGeneratedImage,
  deleteGeneratedImage,
} from "../services/generatedImageStorageService.js";

const testStorage = async () => {
  try {
    console.log("Testing Generated Image Storage...");

    // Test image: 1x1 pixel PNG
    const testImage = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jJZcAAAAASUVORK5CYII=",
      "base64"
    );

    const result = await uploadGeneratedImage({
      userId: "695000000000000000000001",
      buffer: testImage,
      contentType: "image/png",
    });

    console.log("\nUpload successful!");
    console.log("Image URL:", result.imageUrl);
    console.log("Storage Path:", result.storagePath);

    console.log("\nDeleting test image...");

    await deleteGeneratedImage(result.storagePath);

    console.log("Test image deleted successfully!");
  } catch (error) {
    console.error("Storage test failed:");
    console.error(error.message);
  }
};

testStorage();

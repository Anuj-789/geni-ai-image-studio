
import "dotenv/config";
import fs from "node:fs";

import aiProviderManager from "../services/ai/aiProviderManager.js";

const testProviderManager = async () => {
  try {
    console.log("Testing Common AI Provider Manager...");

    const result = await aiProviderManager.generateImage({
      prompt:
        "A beautiful futuristic city at sunset, cinematic lighting, highly detailed, realistic photography",
      aspectRatio: "1:1",
    });

    const extensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensions[result.contentType];

    if (!extension) {
      throw new Error("Unsupported generated image format.");
    }

    const filePath = `manager-test.${extension}`;

    fs.writeFileSync(filePath, result.buffer);

    console.log("\nImage generated successfully!");
    console.log("Provider:", result.provider);
    console.log("Model:", result.model);
    console.log("Fallback Used:", result.fallbackUsed);
    console.log("Content Type:", result.contentType);
    console.log("Image Size:", result.buffer.length, "bytes");
    console.log("Saved at:", filePath);

    if (result.previousFailures?.length) {
      console.log("Previous provider failures:");
      console.log(result.previousFailures);
    }
  } catch (error) {
    console.error("\nProvider Manager test failed:");
    console.error("Code:", error.code || "UNKNOWN_ERROR");
    console.error("Message:", error.message);
    console.error("Status:", error.status || "N/A");

    if (error.providerFailures) {
      console.error("Provider failures:", error.providerFailures);
    }
  }
};

testProviderManager();
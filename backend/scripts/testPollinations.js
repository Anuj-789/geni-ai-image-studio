
import "dotenv/config";
import fs from "node:fs";
import pollinationsService from "../services/ai/providers/pollinationsService.js";

const testPollinations = async () => {
  try {
    console.log("Testing Pollinations image generation...");

    const result = await pollinationsService.generateImage({
      prompt:
        "A beautiful futuristic city at sunset, cinematic lighting, highly detailed, realistic photography",
      aspectRatio: "1:1",
    });

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[result.contentType];

    const filePath = `pollinations-test.${extension}`;

    fs.writeFileSync(filePath, result.buffer);

    console.log("Image generated successfully!");
    console.log("Provider:", result.provider);
    console.log("Model:", result.model);
    console.log("Content Type:", result.contentType);
    console.log("Image Size:", result.buffer.length, "bytes");
    console.log("Saved at:", filePath);
  } catch (error) {
    console.error("Pollinations test failed:");
    console.error("Code:", error.code || "UNKNOWN_ERROR");
    console.error("Message:", error.message);
    console.error("Status:", error.status || "N/A");
    console.error("Retryable:", error.retryable ?? false);
  }
};

testPollinations();
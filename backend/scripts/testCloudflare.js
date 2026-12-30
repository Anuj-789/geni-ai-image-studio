
import "dotenv/config";
import fs from "node:fs";
import cloudflareService from "../services/ai/providers/cloudflareService.js";

const testCloudflare = async () => {
  try {
    console.log("Testing Cloudflare image generation...");

    const result = await cloudflareService.generateImage({
      prompt:
        "A beautiful futuristic city at sunset, cinematic lighting, highly detailed, realistic photography",
      aspectRatio: "1:1",
    });

    const extension = result.contentType.includes("png")
      ? "png"
      : result.contentType.includes("jpeg")
        ? "jpg"
        : "webp";

    const filePath = `cloudflare-test.${extension}`;

    fs.writeFileSync(filePath, result.buffer);

    console.log("Image generated successfully!");
    console.log("Provider:", result.provider);
    console.log("Model:", result.model);
    console.log("Content Type:", result.contentType);
    console.log("Image Size:", result.buffer.length, "bytes");
    console.log("Saved at:", filePath);
  } catch (error) {
    console.error("Cloudflare test failed:");
    console.error("Code:", error.code || "UNKNOWN_ERROR");
    console.error("Message:", error.message);
    console.error("Retryable:", error.retryable ?? false);
  }
};

testCloudflare();

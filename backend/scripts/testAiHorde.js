
import "dotenv/config";
import fs from "node:fs";

import aiHordeService from "../services/ai/providers/aiHordeService.js";

const testAiHorde = async () => {
  try {
    console.log("Testing AI Horde image generation...");
    console.log("Waiting for generation...");

    const result = await aiHordeService.generateImage({
      prompt:
        "A beautiful realistic photograph of a modern house surrounded by green mountains, sunny day, professional photography",
      aspectRatio: "1:1",
    });

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[result.contentType];

    const filePath = `aihorde-test.${extension}`;

    fs.writeFileSync(filePath, result.buffer);

    console.log("Image generated successfully!");
    console.log("Provider:", result.provider);
    console.log("Model:", result.model);
    console.log("Job ID:", result.jobId);
    console.log("Content Type:", result.contentType);
    console.log("Image Size:", result.buffer.length, "bytes");
    console.log("Saved at:", filePath);
  } catch (error) {
    console.error("AI Horde test failed:");
    console.error("Code:", error.code || "UNKNOWN_ERROR");
    console.error("Message:", error.message);
    console.error("Status:", error.status || "N/A");
    console.error("Retryable:", error.retryable ?? false);
  }
};

testAiHorde();

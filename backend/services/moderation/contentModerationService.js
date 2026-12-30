
import moderationConfig from "../../config/moderationConfig.js";

import moderateKeywords from "./keywordModerationService.js";
import moderateWithLlamaGuard from "./llamaGuardService.js";

const contentModerationService = {
  async moderatePrompt(prompt) {
    if (!moderationConfig.enabled) {
      const error = new Error(
        "Content moderation is currently unavailable."
      );

      error.statusCode = 503;
      error.code = "MODERATION_DISABLED";

      throw error;
    }

    if (
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > moderationConfig.maxPromptLength
    ) {
      return {
        safe: false,
        reason: "INVALID_PROMPT",
      };
    }

    // Layer 1: Keyword and pattern checking
    if (moderationConfig.keywordCheckEnabled) {
      const keywordResult = moderateKeywords(prompt);

      if (!keywordResult.safe) {
        return {
          safe: false,
          reason: keywordResult.reason,
          category: null,
        };
      }
    }

    // Layer 2: AI-based moderation
    try {
      const aiResult = await moderateWithLlamaGuard(prompt);

      if (!aiResult.safe) {
        return {
          safe: false,
          reason: "AI_MODERATION_REJECTED",
          category: aiResult.category,
        };
      }

      return {
        safe: true,
        reason: null,
        category: null,
      };
    } catch (error) {
      // Fail closed: never allow a prompt when moderation fails.
      if (moderationConfig.failClosed) {
        const moderationError = new Error(
          "We could not verify your prompt's safety. Please try again later."
        );

        moderationError.statusCode = 503;
        moderationError.code = "MODERATION_UNAVAILABLE";

        throw moderationError;
      }

      // This branch is disabled by our current fail-closed config.
      throw error;
    }
  },
};

export default contentModerationService;

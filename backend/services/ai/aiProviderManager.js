
import aiProviders from "../../config/aiProviders.js";

import cloudflareService from "./providers/cloudflareService.js";
import pollinationsService from "./providers/pollinationsService.js";
import aiHordeService from "./providers/aiHordeService.js";

const PROVIDER_SERVICES = {
  cloudflare: cloudflareService,
  pollinations: pollinationsService,
  aiHorde: aiHordeService,
};

const PROVIDER_CONFIG_CHECKS = {
  cloudflare: () =>
    Boolean(
      process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_API_TOKEN
    ),

  pollinations: () =>
    Boolean(process.env.POLLINATIONS_API_KEY),

  aiHorde: () =>
    Boolean(
      process.env.AI_HORDE_API_KEY &&
      process.env.AI_HORDE_CLIENT_AGENT
    ),
};

const getAvailableProviders = (aspectRatio) => {
  return Object.entries(aiProviders)
    .filter(([name, config]) => {
      const service = PROVIDER_SERVICES[name];

      const isConfigured =
        PROVIDER_CONFIG_CHECKS[name]?.() ?? false;

      const supportsAspectRatio =
        config.capabilities?.aspectRatios?.includes(
          aspectRatio
        );

      return (
        config.enabled &&
        service &&
        isConfigured &&
        supportsAspectRatio
      );
    })
    .sort(
      ([, first], [, second]) =>
        first.priority - second.priority
    );
};

const generateImage = async ({
  prompt,
  aspectRatio = "1:1",
}) => {
  if (
    !prompt ||
    typeof prompt !== "string" ||
    !prompt.trim()
  ) {
    const error = new Error("A valid prompt is required.");
    error.code = "INVALID_PROMPT";
    error.status = 400;
    error.retryable = false;
    throw error;
  }

  if (!aiProviders || !Object.keys(aiProviders).length) {
    throw new Error("No AI providers are configured.");
  }

  const availableProviders =
    getAvailableProviders(aspectRatio);

  if (!availableProviders.length) {
    const error = new Error(
      "No configured AI provider supports this aspect ratio."
    );

    error.code = "NO_AVAILABLE_PROVIDER";
    error.status = 503;
    error.retryable = false;

    throw error;
  }

  const failures = [];

  for (const [providerName] of availableProviders) {
    const service = PROVIDER_SERVICES[providerName];

    try {
      console.log(
        `[AI] Trying provider: ${providerName}`
      );

      const result = await service.generateImage({
        prompt: prompt.trim(),
        aspectRatio,
      });

      console.log(
        `[AI] Image generated using: ${providerName}`
      );

      return {
        ...result,
        provider: providerName,
        fallbackUsed: failures.length > 0,
        previousFailures: failures,
      };
    } catch (error) {
      console.error(
        `[AI] Provider ${providerName} failed:`,
        error.message
      );

      failures.push({
        provider: providerName,
        code: error.code || "UNKNOWN_ERROR",
        message: error.message,
      });

      // Do not fallback for non-retryable errors
      if (error.retryable !== true) {
        error.previousFailures = failures;
        throw error;
      }
    }
  }

  const error = new Error(
    "All compatible AI providers are currently unavailable."
  );

  error.code = "ALL_PROVIDERS_FAILED";
  error.status = 503;
  error.retryable = true;
  error.providerFailures = failures;

  throw error;
};

export default {
  generateImage,
};

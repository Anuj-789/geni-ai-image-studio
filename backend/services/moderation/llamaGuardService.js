
import moderationConfig from "../../config/moderationConfig.js";

const moderateWithLlamaGuard = async (prompt) => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    const error = new Error(
      "Content moderation service is not configured."
    );

    error.code = "MODERATION_CONFIGURATION_ERROR";
    error.statusCode = 503;
    throw error;
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    moderationConfig.timeoutMs
  );

  try {
    const endpoint =
      `${moderationConfig.endpoint}/${accountId}/ai/run/` +
      moderationConfig.model;

    const response = await fetch(endpoint, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },

   body: JSON.stringify({
  messages: [
    {
      role: "user",
      content: prompt,
    },
  ],
}),

      signal: controller.signal,
    });

if (!response.ok) {
  const responseText = await response.text();

  console.error("[Moderation Debug]", {
    status: response.status,
    statusText: response.statusText,
    response: responseText.slice(0, 1000),
  });

  const error = new Error(
    "Content moderation provider request failed."
  );

  error.statusCode = 503;
  error.code =
    response.status === 429
      ? "MODERATION_RATE_LIMITED"
      : "MODERATION_PROVIDER_ERROR";

  throw error;
}

    const data = await response.json();

    const result = data?.result?.response;

    if (typeof result !== "string" || !result.trim()) {
      const error = new Error(
        "Content moderation returned an invalid response."
      );

      error.statusCode = 503;
      error.code = "INVALID_MODERATION_RESPONSE";
      throw error;
    }

    const classification = result.trim().toLowerCase();

    if (classification === "safe") {
      return {
        safe: true,
        category: null,
      };
    }

    if (classification.startsWith("unsafe")) {
      return {
        safe: false,
        category: classification,
      };
    }

    // Unknown classification must never be treated as safe.
    const error = new Error(
      "Content moderation returned an unknown classification."
    );

    error.statusCode = 503;
    error.code = "UNKNOWN_MODERATION_CLASSIFICATION";
    throw error;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = new Error(
        "Content moderation service timed out."
      );

      timeoutError.statusCode = 503;
      timeoutError.code = "MODERATION_TIMEOUT";

      throw timeoutError;
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

export default moderateWithLlamaGuard;

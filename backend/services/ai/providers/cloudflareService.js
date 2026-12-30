
const MODEL = "@cf/black-forest-labs/flux-1-schnell";

const ASPECT_RATIOS = {
  "1:1": { width: 1024, height: 1024 },
  "16:9": { width: 1280, height: 720 },
  "9:16": { width: 720, height: 1280 },
};

const createProviderError = (message, code, status, retryable = false) => {
  const error = new Error(message);

  error.provider = "cloudflare";
  error.code = code;
  error.status = status;
  error.retryable = retryable;

  return error;
};

const generateImage = async ({
  prompt,
  aspectRatio = "1:1",
}) => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  // Check API configuration
  if (!accountId || !apiToken) {
    throw createProviderError(
      "Cloudflare API configuration is missing.",
      "CLOUDFLARE_CONFIG_MISSING",
      500
    );
  }

  // Validate prompt
  if (
    !prompt ||
    typeof prompt !== "string" ||
    !prompt.trim()
  ) {
    throw createProviderError(
      "A valid prompt is required.",
      "INVALID_PROMPT",
      400
    );
  }

  // Validate aspect ratio
  const dimensions = ASPECT_RATIOS[aspectRatio];

  if (!dimensions) {
    throw createProviderError(
      "Unsupported aspect ratio.",
      "INVALID_ASPECT_RATIO",
      400
    );
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL}`;

  let response;

  // Send generation request
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
        Accept: "application/json, image/*",
      },
      body: JSON.stringify({
        prompt: prompt.trim(),
        steps: 4,
      }),
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      throw createProviderError(
        "Cloudflare image generation timed out.",
        "CLOUDFLARE_TIMEOUT",
        504,
        true
      );
    }

    throw createProviderError(
      "Unable to connect to Cloudflare.",
      "CLOUDFLARE_NETWORK_ERROR",
      503,
      true
    );
  }

  const contentType =
    response.headers.get("content-type") || "";

  // Handle API errors
  if (!response.ok) {
    let errorMessage = "Cloudflare image generation failed.";

    try {
      const errorData = await response.json();

      if (errorData.errors?.length) {
        errorMessage = errorData.errors
          .map((item) => item.message)
          .join(", ");
      } else if (errorData.message) {
        errorMessage = errorData.message;
      }
    } catch {
      // Keep default error message
    }

    const retryable =
      response.status === 429 ||
      response.status >= 500;

    throw createProviderError(
      errorMessage,
      "CLOUDFLARE_API_ERROR",
      response.status,
      retryable
    );
  }

  let imageBuffer;
  let finalContentType = contentType;

  // Handle JSON Base64 response
  if (contentType.includes("application/json")) {
    let responseData;

    try {
      responseData = await response.json();
    } catch {
      throw createProviderError(
        "Invalid JSON response from Cloudflare.",
        "CLOUDFLARE_INVALID_RESPONSE",
        502,
        true
      );
    }

    const base64Image = responseData?.result?.image;

    if (
      !base64Image ||
      typeof base64Image !== "string"
    ) {
      throw createProviderError(
        "Cloudflare did not return a valid image.",
        "CLOUDFLARE_INVALID_RESPONSE",
        502,
        true
      );
    }

    imageBuffer = Buffer.from(base64Image, "base64");
    finalContentType = "image/jpeg";

  } else if (contentType.startsWith("image/")) {
    // Handle direct binary image response
    const imageArrayBuffer = await response.arrayBuffer();

    imageBuffer = Buffer.from(imageArrayBuffer);

  } else {
    throw createProviderError(
      `Unsupported Cloudflare response type: ${contentType}`,
      "CLOUDFLARE_INVALID_RESPONSE",
      502,
      true
    );
  }

  // Validate image buffer
  if (!imageBuffer || !imageBuffer.length) {
    throw createProviderError(
      "Cloudflare returned an empty image.",
      "CLOUDFLARE_EMPTY_IMAGE",
      502,
      true
    );
  }

  return {
    buffer: imageBuffer,
    contentType: finalContentType,
    provider: "cloudflare",
    model: MODEL,
    width: dimensions.width,
    height: dimensions.height,
  };
};

export default {
  generateImage,
};

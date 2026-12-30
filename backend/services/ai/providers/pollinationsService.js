
const MODEL = "black-forest-labs/flux.1-schnell";

const BASE_URL =
  "https://gen.pollinations.ai/v1/images/generations";

const ASPECT_RATIOS = {
  "1:1": "1024x1024",
  "16:9": "1536x1024",
  "9:16": "1024x1536",
};

const createProviderError = (
  message,
  code,
  status,
  retryable = false
) => {
  const error = new Error(message);

  error.provider = "pollinations";
  error.code = code;
  error.status = status;
  error.retryable = retryable;

  return error;
};

// Detect actual image format from binary data
const detectImageType = (buffer) => {
  if (
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer[0] === 0x89 &&
    buffer.toString("ascii", 1, 4) === "PNG"
  ) {
    return "image/png";
  }

  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
};

const generateImage = async ({
  prompt,
  aspectRatio = "1:1",
}) => {
  const apiKey = process.env.POLLINATIONS_API_KEY;

  // Check API configuration
  if (!apiKey) {
    throw createProviderError(
      "Pollinations API key is missing.",
      "POLLINATIONS_CONFIG_MISSING",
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
  const size = ASPECT_RATIOS[aspectRatio];

  if (!size) {
    throw createProviderError(
      "Unsupported aspect ratio.",
      "INVALID_ASPECT_RATIO",
      400
    );
  }

  let response;

  // Send image generation request
  try {
    response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        prompt: prompt.trim(),
        n: 1,
        size,
        response_format: "b64_json",
      }),
      signal: AbortSignal.timeout(120000),
    });
  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      throw createProviderError(
        "Pollinations generation timed out.",
        "POLLINATIONS_TIMEOUT",
        504,
        true
      );
    }

    throw createProviderError(
      "Unable to connect to Pollinations.",
      "POLLINATIONS_NETWORK_ERROR",
      503,
      true
    );
  }

  // Handle API errors
  if (!response.ok) {
    let errorMessage =
      "Pollinations image generation failed.";

    try {
      const errorData = await response.json();

      errorMessage =
        errorData.error?.message ||
        errorData.message ||
        errorData.detail ||
        errorMessage;
    } catch {
      // Keep default error message
    }

    const retryable =
      response.status === 429 ||
      response.status >= 500;

    throw createProviderError(
      errorMessage,
      "POLLINATIONS_API_ERROR",
      response.status,
      retryable
    );
  }

  // Parse JSON response
  let responseData;

  try {
    responseData = await response.json();
  } catch {
    throw createProviderError(
      "Invalid JSON response from Pollinations.",
      "POLLINATIONS_INVALID_RESPONSE",
      502,
      true
    );
  }

  // Extract Base64 image
  const base64Image =
    responseData?.data?.[0]?.b64_json;

  if (
    !base64Image ||
    typeof base64Image !== "string"
  ) {
    throw createProviderError(
      "Pollinations did not return a valid image.",
      "POLLINATIONS_INVALID_IMAGE",
      502,
      true
    );
  }

  // Handle optional data URI prefix
  const cleanBase64 = base64Image.replace(
    /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
    ""
  );

  const imageBuffer = Buffer.from(
    cleanBase64,
    "base64"
  );

  // Validate actual image format
  const contentType = detectImageType(imageBuffer);

  if (!contentType || !imageBuffer.length) {
    throw createProviderError(
      "Pollinations returned invalid image data.",
      "POLLINATIONS_INVALID_IMAGE",
      502,
      true
    );
  }

  return {
    buffer: imageBuffer,
    contentType,
    provider: "pollinations",
    model: MODEL,
    requestedSize: size,
  };
};

export default {
  generateImage,
};

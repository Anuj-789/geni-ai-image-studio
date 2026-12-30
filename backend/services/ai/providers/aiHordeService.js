
const BASE_URL = "https://aihorde.net/api/v2";

const MODEL = "Realistic Vision";

const GENERATION_CONFIG = {
  width: 512,
  height: 512,
  steps: 20,
  n: 1,
};

const POLL_INTERVAL = 5000;
const MAX_WAIT_TIME = 180000;

const createProviderError = (
  message,
  code,
  status,
  retryable = false
) => {
  const error = new Error(message);

  error.provider = "aiHorde";
  error.code = code;
  error.status = status;
  error.retryable = retryable;

  return error;
};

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

const getHeaders = () => {
  const apiKey = process.env.AI_HORDE_API_KEY;
  const clientAgent = process.env.AI_HORDE_CLIENT_AGENT;

  if (!apiKey || !clientAgent) {
    throw createProviderError(
      "AI Horde API configuration is missing.",
      "AI_HORDE_CONFIG_MISSING",
      500
    );
  }

  return {
    apikey: apiKey,
    "Client-Agent": clientAgent,
    "Content-Type": "application/json",
  };
};

const requestJSON = async (url, options) => {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(30000),
    });
  } catch (error) {
    const timeout =
      error.name === "TimeoutError" ||
      error.name === "AbortError";

    throw createProviderError(
      timeout
        ? "AI Horde request timed out."
        : "Unable to connect to AI Horde.",
      timeout
        ? "AI_HORDE_TIMEOUT"
        : "AI_HORDE_NETWORK_ERROR",
      timeout ? 504 : 503,
      true
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw createProviderError(
      "Invalid response received from AI Horde.",
      "AI_HORDE_INVALID_RESPONSE",
      502,
      true
    );
  }

  if (!response.ok) {
    const retryable =
      response.status === 429 ||
      response.status >= 500;

    throw createProviderError(
      data.message ||
        data.error ||
        "AI Horde API request failed.",
      "AI_HORDE_API_ERROR",
      response.status,
      retryable
    );
  }

  return data;
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const generateImage = async ({
  prompt,
  aspectRatio = "1:1",
}) => {
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    throw createProviderError(
      "A valid prompt is required.",
      "INVALID_PROMPT",
      400
    );
  }

  // AI Horde test currently supports square images.
  if (aspectRatio !== "1:1") {
    throw createProviderError(
      "AI Horde currently supports only 1:1 images.",
      "INVALID_ASPECT_RATIO",
      400
    );
  }

  const headers = getHeaders();

  // Step 1: Submit generation job
  const job = await requestJSON(
    `${BASE_URL}/generate/async`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        prompt: prompt.trim(),
        params: GENERATION_CONFIG,
        models: [MODEL],
        dry_run: false,
      }),
    }
  );

  const jobId = job.id;

  if (!jobId) {
    throw createProviderError(
      "AI Horde did not return a generation ID.",
      "AI_HORDE_JOB_ID_MISSING",
      502,
      true
    );
  }

  // Step 2: Poll generation status
  const startTime = Date.now();

  let checkResult;

  while (Date.now() - startTime < MAX_WAIT_TIME) {
    await sleep(POLL_INTERVAL);

    checkResult = await requestJSON(
      `${BASE_URL}/generate/check/${jobId}`,
      {
        method: "GET",
        headers,
      }
    );

    if (checkResult.faulted) {
      throw createProviderError(
        "AI Horde generation failed.",
        "AI_HORDE_GENERATION_FAILED",
        502,
        true
      );
    }

    if (checkResult.done) {
      break;
    }
  }

  if (!checkResult?.done) {
    throw createProviderError(
      "AI Horde generation is taking too long.",
      "AI_HORDE_QUEUE_TIMEOUT",
      504,
      true
    );
  }

  if (checkResult.finished < 1) {
    throw createProviderError(
      "AI Horde did not finish the requested image.",
      "AI_HORDE_NO_IMAGE",
      502,
      true
    );
  }

  // Step 3: Fetch completed generation details
  const result = await requestJSON(
    `${BASE_URL}/generate/status/${jobId}`,
    {
      method: "GET",
      headers,
    }
  );

  const imageUrl = result.generations?.[0]?.img;

  if (!imageUrl) {
    throw createProviderError(
      "AI Horde did not return an image URL.",
      "AI_HORDE_IMAGE_URL_MISSING",
      502,
      true
    );
  }

  // Step 4: Download generated image
  let imageResponse;

  try {
    imageResponse = await fetch(imageUrl, {
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    throw createProviderError(
      "Unable to download the AI Horde image.",
      "AI_HORDE_DOWNLOAD_ERROR",
      503,
      true
    );
  }

  if (!imageResponse.ok) {
    throw createProviderError(
      "AI Horde image download failed.",
      "AI_HORDE_DOWNLOAD_ERROR",
      502,
      true
    );
  }

  const imageArrayBuffer = await imageResponse.arrayBuffer();

  const imageBuffer = Buffer.from(imageArrayBuffer);

  const contentType = detectImageType(imageBuffer);

  if (!contentType || !imageBuffer.length) {
    throw createProviderError(
      "AI Horde returned invalid image data.",
      "AI_HORDE_INVALID_IMAGE",
      502,
      true
    );
  }

  return {
    buffer: imageBuffer,
    contentType,
    provider: "aiHorde",
    model: MODEL,
    width: GENERATION_CONFIG.width,
    height: GENERATION_CONFIG.height,
    jobId,
  };
};

export default {
  generateImage,
};

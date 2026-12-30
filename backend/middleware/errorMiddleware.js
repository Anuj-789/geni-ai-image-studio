
import multer from "multer";

const errorMiddleware = (err, req, res, next) => {
  console.error("Error:", err.message);

  // Multer Errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Image size cannot exceed 10 MB",
      });
    }

    if (
      err.code === "LIMIT_FILE_COUNT" ||
      err.code === "LIMIT_UNEXPECTED_FILE"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only one profile image is allowed",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Image upload validation failed",
    });
  }

  // Invalid MIME Type
  if (
    err.message ===
    "Only JPG, PNG and WEBP images are allowed"
  ) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // Invalid Image / Sharp Errors
  if (
    err.message?.includes("Input buffer") ||
    err.message?.includes("unsupported image") ||
    err.message?.includes("Input file contains")
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid or corrupted image file",
    });
  }

  // Unsafe Prompt Moderation Error
  if (err.code === "UNSAFE_PROMPT") {
    return res.status(400).json({
      success: false,
      message:
        "This prompt violates our content safety guidelines. Please try a different prompt.",
      code: "UNSAFE_PROMPT",
    });
  }

  // Moderation Service Errors
  if (
    typeof err.code === "string" &&
    err.code.startsWith("MODERATION_")
  ) {
    return res.status(503).json({
      success: false,
      message:
        "We could not verify your prompt's safety. Please try again later.",
      code: "MODERATION_UNAVAILABLE",
    });
  }

  // Other Application Errors
  if (err.statusCode && err.statusCode >= 400 && err.statusCode < 600) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message || "Request could not be completed.",
      ...(err.code ? { code: err.code } : {}),
    });
  }

  // Default Server Error
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

export default errorMiddleware;

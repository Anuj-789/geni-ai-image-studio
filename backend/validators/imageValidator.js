
import aiConfig from "../config/aiConfig.js";
import imageStyles from "../config/imageStyles.js";

const validateImageInput = ({
  prompt,
  style,
  aspectRatio,
  requireStyle = false,
}) => {
  if (
    typeof prompt !== "string" ||
    !prompt.trim()
  ) {
    return "Please enter a valid image prompt.";
  }

  if (prompt.trim().length > aiConfig.maxPromptLength) {
    return `Prompt cannot exceed ${aiConfig.maxPromptLength} characters.`;
  }

  if (
    aspectRatio &&
    !aiConfig.supportedAspectRatios.includes(aspectRatio)
  ) {
    return "Unsupported aspect ratio.";
  }

  if (requireStyle && !style) {
    return "Please select an image style.";
  }

  if (
    style &&
    !Object.prototype.hasOwnProperty.call(imageStyles, style)
  ) {
    return "Invalid image style.";
  }

  return null;
};

const buildEnhancedPrompt = (prompt, style) => {
  const cleanPrompt = prompt.trim();

  if (!style) {
    return cleanPrompt;
  }

  return `${cleanPrompt}. ${imageStyles[style].prompt}`;
};

export {
  validateImageInput,
  buildEnhancedPrompt,
};

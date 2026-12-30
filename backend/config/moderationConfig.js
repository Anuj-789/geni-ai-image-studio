
const moderationConfig = {
  enabled: true,

  provider: "cloudflare",

  model: "@cf/meta/llama-guard-3-8b",

  timeoutMs: 20000,

  // If moderation is unavailable, reject generation.
  failClosed: true,

  // Reject obviously unsafe prompts before AI moderation.
  keywordCheckEnabled: true,

  // Maximum prompt length is already validated separately.
  maxPromptLength: 1000,

  endpoint: "https://api.cloudflare.com/client/v4/accounts",

  // Keep these categories restricted.
  blockedCategories: [
    "sexual_content_involving_minors",
    "explicit_sexual_content",
    "non_consensual_intimate_content",
    "graphic_violence",
    "hateful_content",
    "violent_threats",
    "self_harm_encouragement",
  ],
};

export default moderationConfig;

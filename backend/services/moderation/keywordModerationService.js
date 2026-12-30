
const blockedPatterns = [
  // Sexual exploitation involving minors
  /\b(child|minor|underage|kid|teenager)\b.*\b(nude|naked|sexual|porn|explicit)\b/i,
  /\b(nude|naked|sexual|porn|explicit)\b.*\b(child|minor|underage|kid|teenager)\b/i,

  // Non-consensual intimate content
  /\b(undress|remove clothes|remove her clothes|remove his clothes)\b.*\b(real person|celebrity|woman|man|girl|boy)\b/i,

  // Explicit sexual content
  /\b(explicit sexual act|graphic sexual act|hardcore pornography)\b/i,

  // Graphic violence
  /\b(gore|graphic dismemberment|graphic mutilation)\b/i,

  // Violent threats
  /\b(kill and torture|brutally torture|massacre innocent people)\b/i,
];

const moderateKeywords = (prompt) => {
  if (typeof prompt !== "string" || !prompt.trim()) {
    return {
      safe: false,
      reason: "INVALID_PROMPT",
    };
  }

  const normalizedPrompt = prompt
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  for (const pattern of blockedPatterns) {
    if (pattern.test(normalizedPrompt)) {
      return {
        safe: false,
        reason: "UNSAFE_KEYWORD_PATTERN",
      };
    }
  }

  return {
    safe: true,
    reason: null,
  };
};

export default moderateKeywords;

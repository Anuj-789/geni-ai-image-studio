
const aiProviders = {
  cloudflare: {
    enabled: true,
    priority: 1,
    capabilities: {
      aspectRatios: ["1:1"],
    },
  },

  pollinations: {
    enabled: true,
    priority: 2,
    capabilities: {
      aspectRatios: ["1:1", "16:9", "9:16"],
    },
  },

  aiHorde: {
    enabled: true,
    priority: 3,
    capabilities: {
      aspectRatios: ["1:1"],
    },
  },
};

export default aiProviders;

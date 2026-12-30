export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#091629", surface: "rgba(25,57,99,.43)", line: "rgba(106,199,255,.20)",
        ink: "#f0f8ff", muted: "#a7bed6", primary: "#398bfa", deep: "#2465c9",
        accent: "#67e8f9", success: "#70dfc0", danger: "#f49aba",
      },
      fontFamily: { display: ["Space Grotesk", "sans-serif"], sans: ["DM Sans", "sans-serif"] },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        shimmer: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        spin2: { to: { transform: "rotate(360deg)" } },
      },
      animation: { float: "float 6s ease-in-out infinite", marquee: "marquee 35s linear infinite", shimmer: "shimmer 2s linear infinite", spin2: "spin2 1s linear infinite" },
    },
  },
  plugins: [],
};

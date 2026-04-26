import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0d0d0d",
        surface: "#1a1a1a",
        border: "#2a2a2a",
        cream: "#f0ead6",
        muted: "#8a8472",
        gold: "#c9a84c",
        danger: "#e74c3c",
        success: "#2ecc71",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        flipIn: {
          "0%": { transform: "rotateY(90deg)", opacity: "0" },
          "100%": { transform: "rotateY(0)", opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        softPulse: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        flipIn: "flipIn 350ms ease-out forwards",
        slideUp: "slideUp 400ms ease-out forwards",
        softPulse: "softPulse 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

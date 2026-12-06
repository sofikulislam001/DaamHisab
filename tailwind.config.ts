import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#050000", panel: "#0b0000", line: "#2a0707",
        brand: { DEFAULT: "#dc2626", soft: "#ef4444", deep: "#7f1d1d" },
        muted: "#a1a1aa"
      },
      boxShadow: { glow: "0 0 24px rgba(220,38,38,.25)" }
    }
  },
  plugins: []
};
export default config;

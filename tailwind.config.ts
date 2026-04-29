import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e14",
          panel: "#11161f",
          subtle: "#161c27",
          hover: "#1c2333",
        },
        border: {
          DEFAULT: "#1f2733",
          strong: "#2a3444",
        },
        ink: {
          DEFAULT: "#e6edf3",
          muted: "#8b949e",
          dim: "#6e7681",
        },
        accent: {
          DEFAULT: "#5b8dff",
          glow: "#7aa6ff",
        },
        signal: {
          ok: "#3fb950",
          warn: "#d29922",
          danger: "#f85149",
          info: "#58a6ff",
          violet: "#a371f7",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

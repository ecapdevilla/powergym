import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#070b14",
        surface: "#101827",
        "surface-2": "#172133",
        "surface-3": "#1f2d44",
        border: "#26364f",
        text: "#f1f5f9",
        "text-2": "#a8b6cc",
        "text-3": "#7f90aa",
        accent: "#22d3ee",
        "accent-2": "#3b82f6",
        success: "#22c55e",
        warning: "#f59e0b",
        danger: "#ef4444",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "16px",
        md: "10px",
      },
    },
  },
  plugins: [],
} satisfies Config;

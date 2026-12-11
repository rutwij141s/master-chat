import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-montserrat-alternates)",
          "'Montserrat Alternates'",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "'Liberation Mono'",
          "'Courier New'",
          "monospace",
        ],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        neu: {
          base: "var(--neu-base)",
          surface: "var(--neu-surface)",
          accent: "var(--neu-accent)",
          accentHover: "var(--neu-accent-hover)",
        },
        brutal: {
          bg: "var(--neu-base)",
          surface: "var(--neu-surface)",
          accent: "var(--neu-accent)",
          accentHover: "var(--neu-accent-hover)",
          border: "rgba(255,255,255,0.6)",
          yellow: "#f59e0b",
          green: "#10b981",
          blue: "#3b82f6",
          orange: "#f97316",
          purple: "#8b5cf6",
          pink: "#ec4899",
          cyan: "#06b6d4",
          amber: "#f59e0b",
          dark: "#1e293b",
          muted: "#cbd5e1",
        },
      },
      boxShadow: {
        neu: "6px 6px 14px var(--neu-shadow-dark), -6px -6px 14px var(--neu-shadow-light)",
        "neu-sm": "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)",
        "neu-lg": "10px 10px 22px var(--neu-shadow-dark), -10px -10px 22px var(--neu-shadow-light)",
        "neu-xl": "14px 14px 28px var(--neu-shadow-dark), -14px -14px 28px var(--neu-shadow-light)",
        "neu-inset": "inset 4px 4px 9px var(--neu-shadow-dark), inset -4px -4px 9px var(--neu-shadow-light)",
        "neu-inset-sm": "inset 2px 2px 5px var(--neu-shadow-dark), inset -2px -2px 5px var(--neu-shadow-light)",
        brutal: "6px 6px 14px var(--neu-shadow-dark), -6px -6px 14px var(--neu-shadow-light)",
        "brutal-sm": "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)",
        "brutal-md": "8px 8px 18px var(--neu-shadow-dark), -8px -8px 18px var(--neu-shadow-light)",
        "brutal-lg": "10px 10px 22px var(--neu-shadow-dark), -10px -10px 22px var(--neu-shadow-light)",
        "brutal-xl": "14px 14px 28px var(--neu-shadow-dark), -14px -14px 28px var(--neu-shadow-light)",
      },
    },
  },
  plugins: [],
};

export default config;

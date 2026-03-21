import type { Config } from "tailwindcss";

/**
 * Note: Tailwind CSS v4 uses CSS-based configuration via @theme in globals.css.
 * This file serves as a reference for the design tokens used in this project.
 * The actual theme values are defined in src/app/globals.css.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 50: "#FFFDF7", 100: "#FFF8E7", 200: "#FFF0CC" },
        coffee: {
          300: "#A0826D",
          500: "#6B4226",
          700: "#3E2216",
          900: "#1E0F09",
        },
        amber: { 400: "#F4A261", 500: "#E49336" },
        skylark: { 400: "#8CB369", 500: "#6A994E" },
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

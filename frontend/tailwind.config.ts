import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: {
            DEFAULT: "#145C38", // Deep Forest Green
            dark: "#0F462A",
            light: "#1C7A4B",
          },
          olive: {
            DEFAULT: "#668B45", // Olive Green
            light: "#82A85F",
            dark: "#4E6C33",
          },
          gold: {
            DEFAULT: "#C6A45C", // Champagne Gold
            light: "#D8BC7D",
            dark: "#A8863E",
          },
          ivory: {
            DEFAULT: "#FAF8F0", // Warm Ivory
            dark: "#EFEBDD",
            light: "#FCFAF5",
          },
          charcoal: {
            DEFAULT: "#242820", // Dark Charcoal
            light: "#40463B",
            muted: "#6B7264",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;

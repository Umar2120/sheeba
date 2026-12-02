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
        primary: {
          DEFAULT: "#8B4513",
          light: "#A0522D",
          dark: "#6B3423",
        },
        secondary: {
          DEFAULT: "#D2691E",
          light: "#CD853F",
          dark: "#B85A1C",
        },
        accent: {
          DEFAULT: "#CD853F",
          light: "#DEB887",
          dark: "#B87333",
        },
      },
    },
  },
  plugins: [],
};

export default config;
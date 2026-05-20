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
        airline: {
          navy: "#0c2340",
          blue: "#1e5aa8",
          sky: "#e8f1fa",
          accent: "#c9a227",
        },
      },
    },
  },
  plugins: [],
};
export default config;

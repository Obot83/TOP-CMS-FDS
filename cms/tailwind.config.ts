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
        primary: { DEFAULT: "#990000", 50:"#FDF2F2", 100:"#FBE5E5", 500:"#990000", 600:"#7D0000", 700:"#630000" },
        sidebar: "#1A1A2E",
      },
    },
  },
  plugins: [],
};
export default config;

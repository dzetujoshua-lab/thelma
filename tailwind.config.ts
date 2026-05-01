// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-sora)", "Sora", "sans-serif"],
        body: ["var(--font-dm)", "DM Sans", "sans-serif"],
      },
      colors: {
        ink:    "#0D1117",
        ink2:   "#374151",
        ink3:   "#6B7280",
        ink4:   "#9CA3AF",
        green:  "#00C48C",
        border: "#E5E7EB",
        mtn:    "#FFCC00",
        telecel:"#E30613",
        at:     "#0066B3",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;

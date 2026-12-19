import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        v2v: {
          primary: "#6C20D9",
          "primary-hover": "#5817B8",
          deep: "#351078",
          accent: "#A855F7",
          bg: "#F8F7FC",
          text: "#21143B",
          soft: "#EFE8FC",
        },
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(53, 16, 120, 0.08)",
        "card-hover": "0 16px 36px -8px rgba(108, 32, 217, 0.18)",
        glow: "0 0 32px -4px rgba(168, 85, 247, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;

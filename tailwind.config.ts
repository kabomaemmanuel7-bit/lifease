import type { Config } from "tailwindcss";

const c = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wine: { 50: c("wine-50"), 100: c("wine-100"), 200: c("wine-200"), 300: c("wine-300"), 400: c("wine-400"), 500: c("wine-500"), 600: c("wine-600"), 700: c("wine-700"), 800: c("wine-800"), 900: c("wine-900") },
        beige: { 50: c("beige-50"), 100: c("beige-100"), 200: c("beige-200"), 300: c("beige-300") },
        ink: { 900: c("ink-900"), 600: c("ink-600"), 400: c("ink-400") },
        cream: c("cream"),
      },
      borderRadius: { sm: "8px", md: "12px", lg: "16px", xl: "20px", pill: "999px" },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 3px rgba(43, 12, 19, 0.06)" },
    },
  },
  plugins: [],
};

export default config;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'IBM Plex Sans'", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#edf9f7",
          100: "#d6f2ec",
          200: "#ade4d8",
          300: "#7bcfbf",
          400: "#48b9a5",
          500: "#289d8a",
          600: "#1d7c6d",
          700: "#1c6359",
          800: "#1b4f48",
          900: "#1a433d"
        }
      },
      boxShadow: {
        panel: "0 10px 40px -16px rgba(18, 46, 39, 0.35)",
      },
    },
  },
  plugins: [],
};

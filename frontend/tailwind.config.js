/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Main Dark Teal Background
        mainBg: "#065b63",

        // Primary Aqua Accent
        primary: "#1fe2a1",

        // Lime Green Secondary Accent
        secondary: "#7bff53",

        // Logo Gem
        gem: "#14f5d0",

        // White Text
        light: "#ffffff",
      },

      backgroundImage: {
        // Button Gradient Like Screenshot
        "btn-green":
          "linear-gradient(90deg, #1fe2a1 0%, #7bff53 100%)",

        // Hero Gradient (subtle teal)
        "hero-teal":
          "linear-gradient(180deg, #065b63 0%, #04454c 100%)",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#141A2E",
        slate: {
          950: "#0B0F1E",
        },
        brand: {
          50: "#EFF3FF",
          100: "#DCE4FF",
          400: "#5B7CFA",
          500: "#3D5CE0",
          600: "#2E47BF",
          700: "#243897",
        },
        urgent: {
          50: "#FEF0EE",
          500: "#E0492E",
          600: "#C63A22",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,26,46,0.06), 0 8px 24px -12px rgba(20,26,46,0.12)",
      },
    },
  },
  plugins: [],
};

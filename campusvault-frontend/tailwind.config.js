/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EFF6FF",
          100: "#DCEEFF",
          200: "#B5DBFF",
          400: "#4FA8F7",
          500: "#2E9BF5",
          600: "#1D82DB",
          700: "#1667AF",
        },
        ink: "#14213D",
        accent: {
          pink: "#FF6FA0",
          "pink-dark": "#B23A63",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

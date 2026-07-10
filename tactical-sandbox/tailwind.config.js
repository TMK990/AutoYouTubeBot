/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        terrain: {
          plains: "#c7d68f",
          mountain: "#8b7d6b",
          river: "#4f9fdb",
          forest: "#3f7d43",
        },
        player: "#2563eb",
        enemy: "#dc2626",
      },
    },
  },
  plugins: [],
};

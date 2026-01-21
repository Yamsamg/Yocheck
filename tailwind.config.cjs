/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "Noto Sans KR", "sans-serif"],
        body: ["Noto Sans KR", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#4da3ff",
          light: "#e6f2ff",
          soft: "#cfe6ff",
          deep: "#2d7fd9",
        },
        ink: {
          DEFAULT: "#0f172a",
          light: "#475569",
        },
        status: {
          safe: "#b7e5c5",
          safeText: "#1f6b3a",
          care: "#c7d9ff",
          careText: "#1e6bff",
          caution: "#ffd59a",
          cautionText: "#b85c00",
          danger: "#ffc5c5",
          dangerText: "#b42318",
        },
      },
      boxShadow: {
        card: "0 12px 30px -20px rgba(15, 23, 42, 0.35)",
      },
    },
  },
  plugins: [],
};

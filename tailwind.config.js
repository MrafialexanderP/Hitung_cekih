/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Brand
        brand: {
          50:  "#fef2f2",
          100: "#fee2e2",
          200: "#fecaca",
          300: "#fca5a5",
          400: "#f87171",
          500: "#ef4444",
          600: "#dc2626",
          700: "#b91c1c",
          800: "#991b1b",
          900: "#7f1d1d",
        },
        // Surfaces (dark)
        dark: {
          bg:       "#0f172a",
          surface:  "#1e293b",
          card:     "#334155",
          elevated: "#475569",
          border:   "#334155",
          muted:    "#64748b",
        },
        // Surfaces (light)
        light: {
          bg:       "#f8fafc",
          surface:  "#ffffff",
          card:     "#f1f5f9",
          elevated: "#e2e8f0",
          border:   "#e2e8f0",
          muted:    "#94a3b8",
        },
        // Semantic
        success: "#22c55e",
        warning: "#f59e0b",
        danger:  "#ef4444",
        info:    "#3b82f6",
      },
    },
  },
  plugins: [],
};

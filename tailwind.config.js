/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        risk: { high: "#f43f5e", medium: "#f59e0b", low: "#10b981" },
        panel: "#0f172a",
        edge: "#1e293b",
      },
    },
  },
  plugins: [],
};

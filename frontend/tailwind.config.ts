import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16201d",
        paper: "#fbfaf7",
        smoke: "#f2f0ea",
        mint: "#23785f",
        sage: "#dce8df",
        coral: "#d85f45",
        amber: "#e8a23b",
        steel: "#53615d"
      },
      boxShadow: {
        soft: "0 16px 42px rgba(22, 32, 29, 0.10)",
        lift: "0 22px 60px rgba(22, 32, 29, 0.16)"
      }
    }
  },
  plugins: []
};

export default config;

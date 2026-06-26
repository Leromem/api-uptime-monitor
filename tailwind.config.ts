import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172121",
        mist: "#eef3f1",
        pine: "#235347",
        coral: "#d95d39",
        amber: "#f0b429",
        sky: "#2d9cdb"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 33, 33, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

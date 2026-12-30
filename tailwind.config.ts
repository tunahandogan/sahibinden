import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // sahibinden design tokens (measured from source)
        ink: {
          DEFAULT: "#111214",
          80: "rgba(17, 18, 20, 0.8)",
          64: "rgba(17, 18, 20, 0.64)",
        },
        shb: {
          blue: "#1064bc",
          "blue-hover": "#0d589f",
          teal: "#00a698",
          green: "#1f9670",
          yellow: "#ffe800",
          border: "#dddee0",
          surface: "#fafafa",
          imgbg: "#f4f4f4",
        },
      },
      fontFamily: {
        sans: ["SHBGroteskLegacy", "system-ui", "Segoe UI", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 4px 0 rgba(17, 18, 20, 0.12)",
      },
      borderRadius: {
        card: "8px",
      },
      maxWidth: {
        shell: "944px",
      },
    },
  },
  plugins: [],
};

export default config;

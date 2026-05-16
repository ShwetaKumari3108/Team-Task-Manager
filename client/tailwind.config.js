export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#FFFFFF",
          900: "#F8FAFC",
          800: "#E5E7EB"
        },
        violet: {
          cta: "#F97316",
          hover: "#EA580C"
        },
        accent: {
          teal: "#14B8A6",
          blue: "#2563EB"
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      },
      boxShadow: {
        panel: "0 14px 34px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js}",
    "!./src/mock/**/*.{js,vue}",
  ],
  safelist: ["container"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Montserrat",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
      },
      backgroundImage: {
        default:
          "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, rgb(200 200 200), rgb(200 200 200 / 0) 75%)",
      },
      borderWidth: {
        DEFAULT: "0.0625rem",
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "0.75rem" }],
      },
      dropShadow: {
        light: "0.0625rem 0.0625rem 0.0625rem rgba(0 0 0 / 0.5)",
      },
      ringWidth: {
        1: "0.0625rem",
      },
    },
  },
  plugins: [],
};

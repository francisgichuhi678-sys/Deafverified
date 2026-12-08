/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: 'rgb(11 37 69 / <alpha-value>)',
          soft: 'rgb(62 84 112 / <alpha-value>)',
        },
        teal: {
          DEFAULT: 'rgb(11 122 111 / <alpha-value>)',
          dark: 'var(--color-teal-dark)',
          tint: 'var(--color-teal-tint)',
        },
        amber: {
          DEFAULT: 'var(--color-amber)',
          tint: 'var(--color-amber-tint)',
        },
        cream: 'rgb(250 248 243 / <alpha-value>)',
        error: 'var(--color-error)',
      },
      fontFamily: {
        sans: [
          '"Atkinson Hyperlegible"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      borderRadius: {
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};

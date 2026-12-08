/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: 'var(--color-navy)',
          soft: 'var(--color-navy-soft)',
        },
        teal: {
          DEFAULT: 'var(--color-teal)',
          dark: 'var(--color-teal-dark)',
          tint: 'var(--color-teal-tint)',
        },
        amber: {
          DEFAULT: 'var(--color-amber)',
          tint: 'var(--color-amber-tint)',
        },
        cream: 'var(--color-cream)',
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

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary ink and staff-mode surface: #0F2238
        navy: {
          DEFAULT: 'rgb(var(--rgb-navy) / <alpha-value>)',
          // Secondary text: slate #475569 (7.6:1 on white, AAA)
          soft: 'rgb(var(--rgb-navy-soft) / <alpha-value>)',
        },
        // Civic teal #0B7D82, hover #086166, tint #E6F4F4
        teal: {
          DEFAULT: 'rgb(var(--rgb-teal) / <alpha-value>)',
          dark: 'rgb(var(--rgb-teal-dark) / <alpha-value>)',
          tint: 'rgb(var(--rgb-teal-tint) / <alpha-value>)',
        },
        // Verification amber #F5B731, badge bg #FEF6E2, badge text #7A5200
        amber: {
          DEFAULT: 'rgb(var(--rgb-amber) / <alpha-value>)',
          tint: 'rgb(var(--rgb-amber-tint) / <alpha-value>)',
          ink: 'rgb(var(--rgb-amber-ink) / <alpha-value>)',
        },
        // Canvas #F7F9FA (kept under the old name so existing classes work)
        cream: 'rgb(var(--rgb-canvas) / <alpha-value>)',
        canvas: 'rgb(var(--rgb-canvas) / <alpha-value>)',
        line: 'rgb(var(--rgb-line) / <alpha-value>)',
        error: 'rgb(var(--rgb-error) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};

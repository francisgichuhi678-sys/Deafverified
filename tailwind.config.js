/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary ink and staff-mode surface: #0F2238
        navy: {
          DEFAULT: 'rgb(15 34 56 / <alpha-value>)',
          // Secondary text: slate #475569 (7.6:1 on white, AAA)
          soft: 'rgb(71 85 105 / <alpha-value>)',
        },
        // Civic teal #0B7D82, hover #086166, tint #E6F4F4
        teal: {
          DEFAULT: 'rgb(11 125 130 / <alpha-value>)',
          dark: 'rgb(8 97 102 / <alpha-value>)',
          tint: 'rgb(230 244 244 / <alpha-value>)',
        },
        // Verification amber #F5B731, badge bg #FEF6E2, badge text #7A5200
        amber: {
          DEFAULT: 'rgb(245 183 49 / <alpha-value>)',
          tint: 'rgb(254 246 226 / <alpha-value>)',
          ink: 'rgb(122 82 0 / <alpha-value>)',
        },
        // Canvas #F7F9FA (kept under the old name so existing classes work)
        cream: 'rgb(247 249 250 / <alpha-value>)',
        canvas: 'rgb(247 249 250 / <alpha-value>)',
        line: 'rgb(226 232 240 / <alpha-value>)',
        error: 'rgb(179 38 30 / <alpha-value>)',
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

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#bbdcff',
          300: '#7dbfff',
          400: '#369eff',
          500: '#0b7fe8',
          600: '#0062c4',
          700: '#064e9e',
          800: '#0a4282',
          900: '#0e386c',
          950: '#072348',
        },
        accent: {
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        soft: '0 2px 8px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};

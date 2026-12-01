/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EEF4F0',
          100: '#DCE9E1',
          200: '#B9D2C4',
          300: '#8FB5A0',
          400: '#5E8F74',
          500: '#3C6E52',
          600: '#275640',
          700: '#1B4A34',
          800: '#16432C',
          900: '#123B2A',
          950: '#0C2A1E',
        },
        ink: {
          50: '#F7F7F7',
          100: '#EDEDED',
          200: '#D9D9D9',
          300: '#B8B8B8',
          400: '#8A8A8A',
          500: '#5F5F5F',
          600: '#3F3F3F',
          700: '#2A2A2A',
          800: '#1C1C1C',
          900: '#111111',
          950: '#000000',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

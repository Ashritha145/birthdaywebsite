/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#040206',
          900: '#09040e',
          800: '#12081b',
        },
        blush: {
          100: '#fff0f7',
          200: '#ffd6ea',
          300: '#ff9ece',
          400: '#ff5eb0',
          500: '#ff2e93',
          600: '#db1674',
        },
        plum: {
          300: '#d7b4ff',
          400: '#b77aff',
          500: '#9333ea',
          600: '#6b21a8',
        },
        parchment: {
          50: '#fffcf9',
          100: '#fdf7f0',
          200: '#f5eae0',
          300: '#e9d8c9',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

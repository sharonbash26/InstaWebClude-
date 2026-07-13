/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        insta: {
          blue: '#0095f6',
          border: '#dbdbdb',
          gray: '#8e8e8e',
          bg: '#fafafa',
        },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: '#5B7CFF',
      },
      gridTemplateColumns:{
        'auto':'repeat(auto-fit, minmax(250px, 1fr))'
      }
    },
  },
}

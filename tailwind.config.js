/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#1E5A3C', dark: '#14412B', light: '#2E7A55' },
        navy: { DEFAULT: '#14213D', soft: '#2B3A5C' },
        mint: { DEFAULT: '#DDF3E6', deep: '#BDE5CD' },
        cream: { DEFAULT: '#FBF7EE', deep: '#F3ECDB' },
        alert: '#C2410C',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { card: '0 1px 2px rgba(20,33,61,.06), 0 8px 24px -12px rgba(20,33,61,.18)' },
    },
  },
  plugins: [],
}

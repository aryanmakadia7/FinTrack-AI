/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fintech: {
          navy: '#101828',
          card: '#1E293B',
          blue: '#3478F6',
          blueDark: '#2055C7',
          green: '#16A36A',
          greenLight: '#E8F8F0',
          red: '#E11D48',
          redLight: '#FEE2E2',
          bg: '#F5F7FB',
          border: '#E2E8F0',
          muted: '#64748B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
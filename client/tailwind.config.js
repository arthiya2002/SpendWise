/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        shame: {
          red: '#E8341A',
          dark: '#0F0D0C',
          cream: '#F7F2EC',
          muted: '#8A7F76',
        }
      },
      animation: {
        'glitch': 'glitch 2s infinite',
        'flicker': 'flicker 3s infinite',
        'shake': 'shake 0.5s ease-in-out',
        'hp-drain': 'hp-drain 1s ease-out',
      }
    },
  },
  plugins: [],
}

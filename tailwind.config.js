/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'shake': 'shake 0.5s ease-in-out',
        'pulse-red': 'pulse-red 0.5s ease-in-out',
        'combo-flash': 'combo-flash 0.3s ease-in-out',
        'punch': 'punch 0.3s ease-in-out',
        'hit': 'hit 0.3s ease-in-out',
        'ko-flash': 'ko-flash 0.5s ease-in-out',
        'ring-bell': 'ring-bell 0.5s ease-in-out',
        'crowd-cheer': 'crowd-cheer 1s ease-in-out',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        'pulse-red': {
          '0%, 100%': { backgroundColor: 'rgb(239 68 68)' },
          '50%': { backgroundColor: 'rgb(185 28 28)' },
        },
        'combo-flash': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        punch: {
          '0%': { transform: 'translateX(0) rotate(0deg)' },
          '50%': { transform: 'translateX(20px) rotate(15deg)' },
          '100%': { transform: 'translateX(0) rotate(0deg)' },
        },
        hit: {
          '0%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-10px)' },
          '75%': { transform: 'translateX(10px)' },
          '100%': { transform: 'translateX(0)' },
        },
        'ko-flash': {
          '0%, 100%': { backgroundColor: 'rgba(255, 255, 255, 0)' },
          '50%': { backgroundColor: 'rgba(255, 255, 255, 0.3)' },
        },
        'ring-bell': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        'crowd-cheer': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
} 
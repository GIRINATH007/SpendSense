/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C63FF',
          light: '#8B85FF',
          dark: '#5A52E0',
        },
        accent: {
          DEFAULT: '#00D4AA',
          light: '#33DDBB',
          dark: '#00B894',
        },
        background: {
          dark: '#0F0F1A',
          DEFAULT: '#F8F9FA',
        },
        surface: {
          dark: '#1A1A2E',
          dark2: '#16213E',
          DEFAULT: '#FFFFFF',
        },
        text: {
          primary: '#FFFFFF',
          muted: '#8B8FA8',
          dark: '#1A1A2E',
        },
        danger: '#FF4D6D',
        warning: '#FFB703',
        success: '#00D4AA',
      },
      fontFamily: {
        inter: ['Inter_400Regular'],
        'inter-medium': ['Inter_500Medium'],
        'inter-semibold': ['Inter_600SemiBold'],
        'inter-bold': ['Inter_700Bold'],
        'inter-extrabold': ['Inter_800ExtraBold'],
      },
    },
  },
  plugins: [],
};

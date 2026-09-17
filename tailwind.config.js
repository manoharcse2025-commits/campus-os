/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f7',
          100: '#d4dce8',
          200: '#a9b9d1',
          300: '#7e96ba',
          400: '#5373a3',
          500: '#2f5288',
          600: '#1e3a5f',
          700: '#152a45',
          800: '#0f1f33',
          900: '#0a1624',
          950: '#060e18',
        },
        campus: {
          blue: '#2563eb',
          indigo: '#4f46e5',
          violet: '#6d28d9',
          sky: '#0ea5e9',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15, 31, 51, 0.08)',
        card: '0 1px 3px rgba(15, 31, 51, 0.06), 0 8px 24px -8px rgba(15, 31, 51, 0.1)',
        glow: '0 0 0 3px rgba(37, 99, 235, 0.15)',
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(135deg, #0f1f33 0%, #1e3a5f 45%, #2f5288 70%, #4f46e5 100%)',
        'card-gradient': 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
        'accent-gradient': 'linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #6d28d9 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.45s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}

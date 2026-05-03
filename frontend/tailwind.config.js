/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#080915',
        midnight: '#0d1026',
        petal: '#ff6fae',
        roseglass: '#ff9ac8',
        violetglass: '#9b7cff',
        aurora: '#79e8ff',
        champagne: '#ffd89b',
      },
      boxShadow: {
        glow: '0 0 44px rgba(255, 111, 174, 0.28)',
        'aura-blue': '0 0 70px rgba(121, 232, 255, 0.18)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -18px, 0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 24px rgba(255, 111, 174, 0.28)' },
          '50%': { boxShadow: '0 0 44px rgba(255, 111, 174, 0.48)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

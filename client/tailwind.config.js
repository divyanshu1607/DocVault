/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#173B67',
          light: '#234e84',
          dark: '#0e2440',
        },
        secondary: {
          DEFAULT: '#2563EB',
          light: '#3b82f6',
          dark: '#1d4ed8',
        },
        appBg: '#F5F7FB',
        cardBg: '#FFFFFF',
        statusSuccess: '#16A34A',
        statusWarning: '#F59E0B',
        statusDanger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'card-hover': '0 10px 25px -5px rgba(23, 59, 103, 0.08), 0 8px 10px -6px rgba(23, 59, 103, 0.04)',
      },
    },
  },
  plugins: [],
};

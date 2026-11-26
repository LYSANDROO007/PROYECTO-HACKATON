/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          magenta: '#E6006B',
          'magenta-hover': '#C8005D',
          purple: '#5B1478',
          'purple-hover': '#480E60',
          'purple-grad': '#6A1B7A',
          orange: '#FF7A00',
          'orange-hover': '#E56C00',
        },
        alert: {
          'critical-bg': '#FDECEC',
          'critical-text': '#C62828',
          'warn-bg': '#FFF6E5',
          'warn-text': '#B45309',
        },
        surface: {
          light: '#F6F5F9',
          card: '#FFFFFF',
          dark: '#0E0A14',
          'dark-card': '#1B1426',
          'dark-border': '#3A2B52',
        },
        ink: {
          primary: '#1A1625',
          secondary: '#524B63',
          'dark-primary': '#FFFFFF',
          'dark-secondary': '#DDD6E8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#080B12',
          secondary: '#111827',
          card: '#161E2E',
          border: '#1F2937',
          accent: '#2563EB',
          accentHover: '#1D4ED8',
          sky: '#38BDF8',
          text: '#F8FAFC',
          muted: '#94A3B8',
          success: '#22C55E',
          error: '#EF4444',
          warning: '#F59E0B',
        },
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(37, 99, 235, 0.25)',
        card: '0 10px 30px -10px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};

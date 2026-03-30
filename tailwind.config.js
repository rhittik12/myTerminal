/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        terminal: {
          bg: '#020617',
          accent: '#22d3ee',
          accentDeep: '#3b82f6',
          purple: '#8b5cf6',
        },
      },
      boxShadow: {
        terminal:
          '0 28px 80px -24px rgba(2, 6, 23, 0.9), 0 0 0 1px rgba(34, 211, 238, 0.1)',
        'soft-glow': '0 0 30px rgba(34, 211, 238, 0.2)',
      },
      keyframes: {
        'output-fade': {
          '0%': {
            opacity: '0',
            transform: 'translateY(6px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
      animation: {
        'output-fade': 'output-fade 280ms ease-out',
      },
    },
  },
  plugins: [],
}


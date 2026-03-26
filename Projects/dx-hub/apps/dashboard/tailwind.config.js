/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0f1117',
          card: '#161b27',
          elevated: '#1e2535',
          hover: '#252d3f',
          border: 'rgba(255,255,255,0.08)',
        },
        accent: {
          gold: '#d4af37',
          'gold-dim': 'rgba(212,175,55,0.15)',
        },
        oura: {
          DEFAULT: '#8b5cf6',
          dim: 'rgba(139,92,246,0.12)',
          light: '#a78bfa',
        },
        omi: {
          DEFAULT: '#06b6d4',
          dim: 'rgba(6,182,212,0.12)',
          light: '#22d3ee',
        },
        govee: {
          DEFAULT: '#22c55e',
          dim: 'rgba(34,197,94,0.12)',
          light: '#4ade80',
        },
        chart: {
          1: '#8b5cf6', 2: '#06b6d4', 3: '#f59e0b', 4: '#ef4444',
          5: '#22c55e', 6: '#ec4899', 7: '#3b82f6', 8: '#f97316',
          9: '#14b8a6', 10: '#a855f7',
        },
        txt: {
          DEFAULT: '#f0f0f0',
          secondary: '#b0b8cc',
          muted: '#6b7585',
        },
        positive: '#4ade80',
        negative: '#f87171',
        warning: '#fbbf24',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideIn: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          soft: 'rgb(var(--accent-soft) / <alpha-value>)',
        },
      },
      boxShadow: {
        neon: '0 0 12px rgb(var(--accent) / 0.5), 0 0 24px rgb(var(--accent) / 0.25)',
        'neon-strong': '0 0 18px rgb(var(--accent) / 0.7), 0 0 40px rgb(var(--accent) / 0.4)',
        glass: '0 8px 32px rgba(0,0,0,0.18)',
      },
      backdropBlur: { xs: '2px' },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGlow: {
          '0%,100%': { boxShadow: '0 0 12px rgb(var(--accent) / 0.4)' },
          '50%': { boxShadow: '0 0 22px rgb(var(--accent) / 0.7)' },
        },
      },
      animation: {
        floaty: 'floaty 4s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

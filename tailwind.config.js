/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette tokens are CSS variables set per theme in index.css
        // (sand / moss / eucalyptus), so the user can switch live in Settings.
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          soft: 'rgb(var(--c-ink-soft) / <alpha-value>)',
          faint: 'rgb(var(--c-ink-faint) / <alpha-value>)',
        },
        line: 'rgb(var(--c-line) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        sage: {
          50: 'rgb(var(--c-sage-50) / <alpha-value>)',
          100: 'rgb(var(--c-sage-100) / <alpha-value>)',
          200: 'rgb(var(--c-sage-200) / <alpha-value>)',
          300: 'rgb(var(--c-sage-300) / <alpha-value>)',
          400: 'rgb(var(--c-sage-400) / <alpha-value>)',
          500: 'rgb(var(--c-sage-500) / <alpha-value>)',
          600: 'rgb(var(--c-sage-600) / <alpha-value>)',
          700: 'rgb(var(--c-sage-700) / <alpha-value>)',
          800: 'rgb(var(--c-sage-800) / <alpha-value>)',
          900: 'rgb(var(--c-sage-900) / <alpha-value>)',
        },
        clay: {
          50: 'rgb(var(--c-clay-50) / <alpha-value>)',
          100: 'rgb(var(--c-clay-100) / <alpha-value>)',
          200: 'rgb(var(--c-clay-200) / <alpha-value>)',
          300: 'rgb(var(--c-clay-300) / <alpha-value>)',
          400: 'rgb(var(--c-clay-400) / <alpha-value>)',
          500: 'rgb(var(--c-clay-500) / <alpha-value>)',
          600: 'rgb(var(--c-clay-600) / <alpha-value>)',
          700: 'rgb(var(--c-clay-700) / <alpha-value>)',
          800: 'rgb(var(--c-clay-800) / <alpha-value>)',
          900: 'rgb(var(--c-clay-900) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.08)',
        lift: '0 2px 4px rgba(0,0,0,0.10), 0 8px 24px rgba(0,0,0,0.18)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        // Theme-aware surface colors. The actual values live in src/index.css
        // (:root for dark mode, html:not(.dark) for light mode).
        dark: {
          bg: 'rgb(var(--c-bg) / <alpha-value>)',
          sidebar: 'rgb(var(--c-sidebar) / <alpha-value>)',
          card: 'rgb(var(--c-card) / <alpha-value>)',
          border: 'rgb(var(--c-border) / <alpha-value>)',
          hover: 'rgb(var(--c-hover) / <alpha-value>)',
          input: 'rgb(var(--c-input) / <alpha-value>)',
        },
        // Headings / emphasised text: white in dark mode, near-black in light mode
        strong: 'rgb(var(--c-strong) / <alpha-value>)',
      },
    },
  },
  plugins: [],
}

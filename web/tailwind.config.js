/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        line: 'var(--line)',
        gold: 'var(--gold)',
        teal: 'var(--teal)',
        blood: 'var(--blood)',
        victory: 'var(--victory)',
        blueside: 'var(--blue-side)',
        ink: 'var(--text)',
        dim: 'var(--text-dim)',
        faint: 'var(--text-faint)',
      },
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        body: ['"Barlow Condensed"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}

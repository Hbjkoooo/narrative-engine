/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#f5f2ed',
        'bg-elev': '#fbf9f4',
        'bg-editor': '#fdfcf8',
        ink: '#2a2a28',
        'ink-soft': '#5a5a55',
        'ink-faded': '#8a8a85',
        accent: '#5a5a40',
        'accent-hov': '#4a4a34',
        'accent-soft': '#9a9a7a',
        rule: '#d9d4c7',
        'rule-soft': '#e8e3d6',
        'piece-bg': '#fffefa',
        'piece-edge': '#c9c2ae',
        'user-bubble': '#edeadf',
        highlight: '#f0e4c5',
        'dot-live': '#9bb389',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Fraunces"', 'Georgia', 'serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

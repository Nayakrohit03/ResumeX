/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: '#060913',
        navy: '#0b1120',
        slatecard: '#11192e',
      },
      boxShadow: {
        glow: '0 0 35px -8px rgba(56, 189, 248, 0.35)',
        violetglow: '0 0 35px -8px rgba(139, 92, 246, 0.4)',
      },
    },
  },
  plugins: [],
}

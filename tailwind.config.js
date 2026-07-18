/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        retro: ['"Press Start 2P"', 'monospace'],
        pixel: ['"Pixelify Sans"', 'sans-serif'],
      },
      colors: {
        rpg: {
          dark: '#0d0d12',
          panel: '#161622',
          panelLight: '#242436',
          border: '#4a4a6a',
          borderActive: '#8c8cb6',
          gold: '#f7d038',
          goldDim: '#c49e1a',
          green: '#4ef037',
          red: '#ff4b4b',
          blue: '#3ca8ff',
          purple: '#b83cff',
          text: '#f1f5f9',
          textMuted: '#94a3b8',
        }
      },
      boxShadow: {
        'pixel': '4px 4px 0px 0px rgba(0, 0, 0, 0.4)',
        'pixel-in': 'inset 4px 4px 0px 0px rgba(0, 0, 0, 0.4)',
        'pixel-gold': '4px 4px 0px 0px #c49e1a',
        'pixel-green': '4px 4px 0px 0px #2a9d25',
      }
    },
  },
  plugins: [],
}

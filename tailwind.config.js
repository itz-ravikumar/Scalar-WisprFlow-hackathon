/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kirana: {
          red: '#A81D24',      // Traditional Lal Bahi-Khata Crimson
          crimson: '#6E050F',
          green: '#0FA968',    // Jama / Emerald Audio LED
          emerald: '#00643B',
          saffron: '#D49B35',  // Brushed Brass / Pitambari
          sand: '#FAF6EC',     // Aged Ivory Parchment
          dark: '#111316',
          card: '#1E2023'
        },
        surface: {
          DEFAULT: '#111316',
          dim: '#111316',
          bright: '#37393d',
          lowest: '#0c0e11',
          low: '#1a1c1f',
          container: '#1e2023',
          high: '#282a2d',
          highest: '#333538',
        },
        brass: {
          DEFAULT: '#f9bc53',
          container: '#bd8721',
          dark: '#432c00',
        },
        led: {
          emerald: '#5bde97',
          emeraldContainer: '#00643b',
          crimson: '#ffb4ab',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'Hind', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 1.5s ease-out infinite'
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.2)', opacity: '0' }
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          950: '#090a0c',
          900: '#101114',
          850: '#15171b',
          800: '#1c1e23',
          750: '#23262d',
          700: '#2b2f37',
          600: '#3f444e',
          500: '#5e6472',
          400: '#8c92a0',
          300: '#bcc1cb',
          200: '#dedfe3',
          100: '#f1f2f4',
          50: '#f9f9fa',
        },
        parchment: {
          50: '#fcfbf9',
          100: '#f7f4ee',
          200: '#ede8dc',
          300: '#ded5c1',
          400: '#cbbea3',
          500: '#b8a688',
        },
        sage: {
          50: '#f0f7f2',
          500: '#2d6a4f',
          600: '#1b4332',
          700: '#081c15',
        },
        terracotta: {
          500: '#b45309',
          600: '#9a3412',
          700: '#7c2d12',
        }
      },
      transitionTimingFunction: {
        'editorial': 'cubic-bezier(0.16, 1, 0.3, 1)',
      }
    },
  },
  plugins: [],
}

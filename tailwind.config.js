/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(220, 13%, 98%)',
        text: 'hsl(220, 13%, 18%)',
        accent: 'hsl(280, 85%, 60%)',
        border: 'hsl(220, 13%, 91%)',
        danger: 'hsl(0, 84%, 60%)',
        primary: 'hsl(215, 100%, 50%)',
        success: 'hsl(142, 71%, 45%)',
        surface: 'hsl(0, 0%, 100%)',
        'text-muted': 'hsl(220, 9%, 46%)'
      },
      borderRadius: {
        'lg': '16px',
        'md': '10px',
        'sm': '6px'
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px'
      },
      boxShadow: {
        'card': '0 2px 8px hsla(220, 13%, 18%, 0.08)',
        'modal': '0 12px 48px hsla(220, 13%, 18%, 0.18)',
        'card-hover': '0 4px 16px hsla(220, 13%, 18%, 0.12)'
      },
      animation: {
        'slide-in': 'slide-in 250ms cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fade-in 150ms cubic-bezier(0.22, 1, 0.36, 1)'
      },
      keyframes: {
        'slide-in': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        }
      }
    },
  },
  plugins: [],
}
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '.never-dark'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 14,6 Brand Colors (Papelería & Diseño)
        'brand-burgundy': '#800020', // Tu --clr-primary-dk
        'brand-brown-dark': '#5c3717', // Tu --clr-dark
        'brand-brown-medium': '#825e41', // Tu --clr-primary
        'brand-tan': '#dfc2aa', // Tu --clr-accent
        'brand-beige': '#e7ded1', // Tu --clr-cream
        'brand-white': '#ffffff',
        'brand-muted': '#825e41', // Tu --clr-muted

        // WhatsApp brand
        'whatsapp': '#25d366',

        // Mantener tus otros temas (Party/Invitation)
        'party-bg': '#050505',
        'primary': '#7B2CBF',
        'accent-pink': '#FF007F',
        'invitation-bg': '#FDFBF7',
        'invitation-text': '#4E342E',
      },
      fontFamily: {
        'serif': ['"Playfair Display"', 'serif'],
        'sans': ['"Outfit"', 'sans-serif'], // Cambiamos Inter por Outfit
        'outfit': ['"Outfit"', 'sans-serif'],
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'marquee': 'marquee linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #7B2CBF' },
          '100%': { boxShadow: '0 0 20px #FF007F, 0 0 10px #7B2CBF' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-25%)' },
        },
      },
    },
  },
  plugins: [],
}

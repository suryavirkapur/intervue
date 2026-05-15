import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        primary: ["'Sora'", 'sans-serif'],
      },
      colors: {
        'primary-light': '#7765da',
        'primary-medium': '#5767d0',
        'primary-deep': '#4f0dce',
        'text-dark': '#373737',
        'text-medium': '#6e6e6e',
        'text-light': '#ffffff',
        'border-unselected': '#e0e0e0',
      },
    },
  },
  plugins: [],
} satisfies Config;

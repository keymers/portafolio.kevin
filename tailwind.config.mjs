/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B1220',
        surface: '#131F34',
        'surface-alt': '#17253D',
        ink: '#F8FAFC',
        'ink-secondary': '#DCE6F2',
        'ink-muted': '#C2D0E3',
        brand: '#2563EB',
        'brand-hover': '#1D4ED8',
        'brand-ink': '#DBEAFE',
        line: '#2A3B57',
        'holiday-bg': '#121B33',
        'holiday-red': '#DC2626',
        // Aliases de compatibilidad
        primary: '#0B1220',
        secondary: '#131F34',
        accent: '#2563EB',
      },
    },
  },
  plugins: [],
};

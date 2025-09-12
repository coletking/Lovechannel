/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    transparent: 'transparent',
    current: 'currentColor',
    extend: {
      scrollbarHide: ['hover', 'focus'],
      fontFamily: {
        raleway: ['Raleway', 'sans-serif'],
        worksans: ['Work Sans', 'sans-serif'],
        jakartasans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        primary: {
          light: '#4f46e5', // customize your light shade of primary color
          DEFAULT: '#6E5DC6', // customize your default shade of primary color
          dark: '#1d4ed8', // customize your dark shade of primary color
        }
      },
      screens: {
        fold1: { min: '279px', max: '300px' },
        fold: { min: '279px', max: '321px' },
        s8: { min: '359px', max: '370px' },
        se: { min: '375px', max: '389px' },
        pro: { min: '389px', max: '420px' },
        iho: { min: '410px', max: '529px' },
        surface: { min: '530px', max: '559px' },
        surface7: { min: '900px', max: '1000px' },
        surface8: { min: '910px', max: '1130px' },
        nest: { raw: '(height: 600px)' },
        800: { raw: '(height: 800px)' },
        900: { raw: '(height: 900px)' },
        ipad: { min: '550px', max: '768px' },
        ipad2: { min: '530px', max: '738px' },
        ipadAir: { min: '767px', max: '919px' },
        nestHub: { min: '1024px', max: '1199px' },
        nestMax: { min: '1200px', max: '1300px' },
        '2.5xl': { min: '1750px', max: '1800px' },
        '3xl': '1800px',
        xs: '320px',
      },
   
      boxShadow: {
        // light
        'tremor-input': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'tremor-card': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'tremor-dropdown': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        '3xl': '0px 5px 15px rgba(0, 0, 0, 0.12), 0px 15px 35px rgba(103, 110, 118, 0.08)',
      },
      borderRadius: {
        'tremor-small': '0.375rem',
        'tremor-default': '0.5rem',
        'tremor-full': '9999px',
      },
      fontSize: {
        h1: ['80px', { lineHeight: '120%', fontWeight: '600' }],
        h2: ['56px', { lineHeight: '120%', fontWeight: '600' }],
        h3: ['44px', { lineHeight: '120%', fontWeight: '600' }],
        h4: ['36px', { lineHeight: '120%', fontWeight: '600' }],
        h5: ['32px', { lineHeight: '120%', fontWeight: '600' }],
        h6: ['28px', { lineHeight: '120%', fontWeight: '600' }],
        'tremor-label': '0.75rem',
        'tremor-default': ['0.875rem', { lineHeight: '1.25rem' }],
        'tremor-title': ['1.125rem', { lineHeight: '1.75rem' }],
        'tremor-metric': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      animation: {
        fadeIn: 'fadeIn 2s ease-in-out forwards',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
      gridTemplateColumns: {
        fluid: 'repeat(auto-fit, minmax(20.125rem, 1fr))',
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.scrollbar-hidden::-webkit-scrollbar': {
          display: 'none',
        },
        '.scrollbar-hidden': {
          '-ms-overflow-style': 'none', /* For Internet Explorer 10+ */
          'scrollbar-width': 'none', /* For Firefox */
        },
      });
}],
  purge: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  
}



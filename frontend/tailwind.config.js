/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Outfit"', 'sans-serif'],
        body:    ['"Mulish"', 'sans-serif'],
        mono:    ['"Fira Code"', 'monospace'],
      },
      colors: {
        ink:    '#07090f',
        cave:   '#0e1117',
        shell:  '#161d27',
        rim:    '#1f2937',
        faint:  '#374151',
        dim:    '#6b7280',
        soft:   '#9ca3af',
        neon:   '#00ffe0',
        spark:  '#7b61ff',
        ember:  '#ff6b35',
        lime:   '#a3e635',
      },
      backgroundImage: {
        'grid': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231f2937' fill-opacity='0.5'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:   { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pulse2:  { '0%,100%': { opacity: '0.4' }, '50%': { opacity: '1' } },
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        float:   'float 4s ease-in-out infinite',
        pulse2:  'pulse2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

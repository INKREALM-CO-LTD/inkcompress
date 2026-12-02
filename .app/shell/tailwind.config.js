/** @type {import('tailwindcss').Config} */
// Colors come from the --c-* variables in src/theme.css
const ink = (name) => `rgb(var(--c-${name}) / <alpha-value>)`

module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: ink('page'),
        card: ink('card'),
        raised: ink('raised'),
        sunken: ink('sunken'),
        fg: ink('fg'),
        muted: ink('muted'),
        divider: ink('divider'),
        control: ink('control'),
        brand: { DEFAULT: ink('brand'), on: ink('brand-on'), text: ink('brand-text'), focus: ink('focus') },
        ok: { text: ink('ok-text'), soft: ink('ok-soft') },
        warn: { text: ink('warn-text'), soft: ink('warn-soft') },
        bad: { text: ink('bad-text'), soft: ink('bad-soft') },
      },
      fontFamily: { sans: ['Sarabun', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '16px', control: '12px' },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F9',      // page background - cool, clinical, not sterile-white
        surface: '#FFFFFF',     // card backgrounds
        ink: '#1B2733',         // primary text - near-black slate
        muted: '#5B6B7A',        // secondary text
        line: '#E1E5EA',         // borders/dividers
        trust: '#1E3A5F',        // deep slate blue - primary/brand
        'trust-dim': '#284A73',
        action: '#2E8B87',       // muted teal - primary actions, "reviewed" state
        flag: '#C97D30',         // warm amber - flagged domains, needs attention
        alert: '#B3462C',        // deeper terracotta-red - urgent/error states only
      },
      fontFamily: {
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        data: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

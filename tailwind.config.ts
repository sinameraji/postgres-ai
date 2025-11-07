import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'gray-950': '#0a0a0a',
        'gray-900': '#121212',
        'gray-800': '#1f1f1f',
        'brand-green': '#3ecf8e',
      },
    },
  },
  plugins: [],
};

export default config;

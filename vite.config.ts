import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' ensures the built dist/ folder works on any GitHub Pages subpath
// (e.g. https://username.github.io/math-exam/) as well as locally.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});

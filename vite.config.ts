import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' ensures the built dist/ folder works on any GitHub Pages subpath
// (e.g. https://username.github.io/oibas-math/) as well as locally.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/katex')) return 'vendor-katex';
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
          if (id.includes('src/data/tickets')) return 'data-tickets';
          if (id.includes('src/data/modules')) return 'data-modules';
          if (id.includes('src/components/labs')) return 'ui-labs';
        },
      },
    },
  },
});

import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    {
      name: 'preserve-demo-utilities',
      enforce: 'pre',
      transform(css, id) {
        // Vite 6 also exposed these utility names from dependency comments to Tailwind.
        if (id.endsWith('/demo/demo.css')) {
          return css + '\n@source inline("overflow-x-auto whitespace-normal text-lg/7");';
        }
      },
    },
    tailwindcss(),
    react(),
  ],
  root: 'demo',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    // Keep Vite 6's CSS minifier and browser targets for vendor prefixes.
    cssMinify: 'esbuild',
    cssTarget: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    outDir: resolve(__dirname, 'demo-dist'),
    emptyOutDir: true,
  },
  server: {
    open: true,
  },
});

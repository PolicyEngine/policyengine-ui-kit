import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss(), react()],
  root: 'demo',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    // Keep Vite 6's browser range and CSS minifier: Vite 8's own drops some
    // vendor-prefixed rules.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    cssMinify: 'esbuild',
    outDir: resolve(__dirname, 'demo-dist'),
    emptyOutDir: true,
  },
  server: {
    open: true,
  },
});

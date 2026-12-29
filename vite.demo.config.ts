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
    // The same as in vite.config.ts.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    cssMinify: 'esbuild',
    outDir: resolve(__dirname, 'demo-dist'),
    emptyOutDir: true,
  },
  server: {
    open: true,
  },
});

import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Tests that need a real layout engine (hit-testing, stacking order) run in
// headless Chromium with the kit's compiled Tailwind CSS, which jsdom has
// neither of. Run with `bun run test:browser`; the first run on a machine
// needs `bunx playwright install --only-shell chromium`.
export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  test: {
    include: ['tests/**/*.browser.test.tsx'],
    browser: {
      enabled: true,
      provider: 'playwright',
      headless: true,
      // The kit's reduced-motion rule makes the slide and fade animations
      // instant, so a test can measure where a layer ends up.
      instances: [{ browser: 'chromium', context: { reducedMotion: 'reduce' } }],
    },
  },
});

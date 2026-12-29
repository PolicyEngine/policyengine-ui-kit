import { playwright } from '@vitest/browser-playwright';
import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';

// Turns the browser's reduced-motion preference on or off for the page that
// hosts the tests, so a test can watch a real exit animation.
const setReducedMotion: BrowserCommand<['reduce' | 'no-preference']> = async (ctx, value) => {
  if (ctx.provider.name !== 'playwright') throw new Error('setReducedMotion needs Playwright');
  await ctx.page.emulateMedia({ reducedMotion: value });
};

// Turns the mouse wheel at the pointer's current position, as a person
// scrolling does (move the pointer first with userEvent.hover).
const wheel: BrowserCommand<[deltaY: number]> = async (ctx, deltaY) => {
  if (ctx.provider.name !== 'playwright') throw new Error('wheel needs Playwright');
  await ctx.page.mouse.wheel(0, deltaY);
};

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
      provider: playwright({
        launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
        contextOptions: { reducedMotion: 'reduce' },
      }),
      headless: true,
      // The kit's reduced-motion rule makes the slide and fade animations
      // instant, so a test can measure where a layer ends up. Tests that
      // need the animations turn it off with commands.setReducedMotion.
      instances: [{ browser: 'chromium' }],
      commands: { setReducedMotion, wheel },
    },
  },
});

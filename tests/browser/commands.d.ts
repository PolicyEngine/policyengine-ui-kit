import '@vitest/browser/context';

declare module '@vitest/browser/context' {
  interface BrowserCommands {
    /** Set the browser's reduced-motion preference (see vitest.browser.config.ts). */
    setReducedMotion: (value: 'reduce' | 'no-preference') => Promise<void>;
    /** Turn the mouse wheel where the pointer is (see vitest.browser.config.ts). */
    wheel: (deltaY: number) => Promise<void>;
  }
}

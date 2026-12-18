/**
 * The kit's layers next to PolicyEngineShell's sticky header on a site that
 * imports styles.css without theme.css (see noTheme.css). The z-index scale's
 * CSS variables are missing there, so each layer must fall back to the
 * scale's own values rather than to `z-index: auto`.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { page } from '@vitest/browser/context';
import './noTheme.css';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../src/primitives/Dialog';
import { Popover, PopoverContent, PopoverTrigger } from '../../src/primitives/Popover';
import { zIndex } from '../../src/theme/tokens';
import {
  centre,
  expectBackdropAt,
  expectOnTop,
  header,
  headerLeftEdge,
  overlapWithHeader,
  renderInShell,
  settle,
} from './stackingHelpers';

beforeAll(async () => {
  await page.viewport(375, 812);
});

afterEach(() => {
  cleanup();
});

describe('kit layers on a site without theme.css', () => {
  it("draws the shell's mobile menu and its Close button above the header", async () => {
    renderInShell(null);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }));
    await settle();
    const close = within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' });
    expectOnTop(close, overlapWithHeader(close));
    expectBackdropAt(headerLeftEdge(), 'sheet-overlay');
    const overlay = document.querySelector('[data-slot="sheet-overlay"]')!;
    expect(getComputedStyle(overlay).zIndex).toBe(String(zIndex.overlay));
  });

  it('dims the header with a Dialog and draws its Close button on top', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expectBackdropAt(centre(header()), 'dialog-overlay');
    expectOnTop(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
  });

  it('draws a Popover above the header', async () => {
    renderInShell(
      <Popover open>
        <PopoverTrigger>Options</PopoverTrigger>
        <PopoverContent side="top" avoidCollisions={false}>
          Popover body with a few words of text.
        </PopoverContent>
      </Popover>,
    );
    await settle();
    const content = document.querySelector('[data-slot="popover-content"]')!;
    expectOnTop(content, overlapWithHeader(content));
  });
});

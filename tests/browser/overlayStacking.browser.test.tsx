/**
 * Stacking order of the kit's layers next to PolicyEngineShell's sticky
 * header, measured in a real browser with the CSS a consumer compiles from
 * the built package (see stacking.css; run `bun run build` first).
 *
 * Each test opens a layer where it overlaps the header, or another layer,
 * and asks the browser which element is painted on top there. These tests
 * fail if a layer's z-index puts it under the header, as Tailwind's z-50 did
 * under the header's 1000, or under a layer it should cover.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { page } from '@vitest/browser/context';
import type { ReactNode } from 'react';
import './stacking.css';
import { PolicyEngineShell } from '../../src/layout/PolicyEngineShell';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../src/primitives/Dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../src/primitives/DropdownMenu';
import { Popover, PopoverContent, PopoverTrigger } from '../../src/primitives/Popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../src/primitives/Select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '../../src/primitives/Sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../src/primitives/Tooltip';
import { HexagonalMap } from '../../src/visualization/HexagonalMap';

type Point = { x: number; y: number };

function centre(el: Element): Point {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * The element painted on top at a point. Radix's modal layers set
 * `pointer-events: none` on <body>, and elementFromPoint skips elements that
 * ignore pointer events, so a plain probe would look through the header to
 * whatever is painted under it. Turning pointer events back on for the probe
 * makes it report paint order: what a sighted user sees there.
 */
function paintedAt({ x, y }: Point): Element | null {
  const probe = document.createElement('style');
  probe.textContent = '* { pointer-events: auto !important; }';
  document.head.append(probe);
  try {
    return document.elementFromPoint(x, y);
  } finally {
    probe.remove();
  }
}

function describeEl(el: Element | null): string {
  if (!el) return 'nothing';
  const slot = el.closest('[data-slot]')?.getAttribute('data-slot');
  const name = el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30);
  return `<${el.tagName.toLowerCase()}>${slot ? ` in ${slot}` : ''} "${name ?? ''}"`;
}

function expectOnTop(el: Element, at: Point = centre(el)) {
  const hit = paintedAt(at);
  expect(
    hit !== null && el.contains(hit),
    `${describeEl(el)} should be on top at (${at.x}, ${at.y}), but ${describeEl(hit)} is`,
  ).toBe(true);
}

/** Expect an element matching `selector`, or inside one, on top at a point. */
function expectPaintedWithin(at: Point, selector: string) {
  const hit = paintedAt(at);
  expect(
    hit !== null && hit.closest(selector) !== null,
    `${selector} should be on top at (${at.x}, ${at.y}), but ${describeEl(hit)} is`,
  ).toBe(true);
}

/** The shell's sticky header: the menu button's nearest sticky ancestor. */
function header(): HTMLElement {
  // hidden: true, because an open modal layer hides the page, header
  // included, from the accessibility tree.
  let el: HTMLElement | null = screen.getByRole('button', {
    name: 'Toggle navigation',
    hidden: true,
  });
  while (el && getComputedStyle(el).position !== 'sticky') el = el.parentElement;
  if (!el) throw new Error('PolicyEngineShell rendered no sticky header');
  return el;
}

/** Centre of the area `el` shares with the header; fails if they share none. */
function overlapWithHeader(el: Element): Point {
  const a = el.getBoundingClientRect();
  const b = header().getBoundingClientRect();
  const left = Math.max(a.left, b.left);
  const right = Math.min(a.right, b.right);
  const top = Math.max(a.top, b.top);
  const bottom = Math.min(a.bottom, b.bottom);
  expect(right > left && bottom > top, `${describeEl(el)} should overlap the header`).toBe(
    true,
  );
  return { x: (left + right) / 2, y: (top + bottom) / 2 };
}

/** A point on the header's left edge, clear of side sheets and popups. */
function headerLeftEdge(): Point {
  const r = header().getBoundingClientRect();
  return { x: r.left + 8, y: r.top + r.height / 2 };
}

async function settle() {
  // Let Radix position its poppers, then let any animation finish.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
}

function inShell(ui: ReactNode) {
  return (
    <PolicyEngineShell>
      <div style={{ padding: '4px 16px' }}>{ui}</div>
      <p>Page content</p>
    </PolicyEngineShell>
  );
}

/** Render `ui` at the top of the page, right under the shell's header. */
function renderInShell(ui: ReactNode) {
  const result = render(inShell(ui));
  return { ...result, rerender: (next: ReactNode) => result.rerender(inShell(next)) };
}

beforeAll(async () => {
  await page.viewport(375, 812);
});

afterEach(() => {
  cleanup();
  window.scrollTo(0, 0);
});

describe('the sticky header', () => {
  it('stays above positioned page content that scrolls under it', async () => {
    renderInShell(
      <div data-testid="raised" style={{ position: 'relative', zIndex: 10, height: 3000 }}>
        Raised content
      </div>,
    );
    window.scrollTo(0, 400);
    await settle();
    expect(screen.getByTestId('raised').getBoundingClientRect().top).toBeLessThan(0);
    expectOnTop(header());
  });
});

describe("the shell's mobile menu", () => {
  async function openMenu() {
    renderInShell(null);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }));
    await settle();
    return screen.getByRole('dialog');
  }

  it('draws its Close button above the header, so focus on it is visible', async () => {
    const menu = await openMenu();
    const close = within(menu).getByRole('button', { name: 'Close' });
    expectOnTop(close, overlapWithHeader(close));
    close.focus();
    expect(document.activeElement).toBe(close);
    expectOnTop(close);
  });

  it('draws whatever takes focus on opening above the header', async () => {
    const menu = await openMenu();
    const focused = document.activeElement;
    expect(focused && menu.contains(focused)).toBe(true);
    expectOnTop(focused!);
  });

  it('dims the header with its overlay', async () => {
    await openMenu();
    expectPaintedWithin(headerLeftEdge(), '[data-slot="sheet-overlay"]');
  });
});

describe('a kit Sheet opened beside the shell', () => {
  it.each(['top', 'right', 'left'] as const)(
    'draws a %s sheet and its Close button above the header',
    async (side) => {
      renderInShell(
        <Sheet open>
          <SheetContent side={side}>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Choose what the chart shows.</SheetDescription>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      const close = within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' });
      expectOnTop(close, overlapWithHeader(close));
    },
  );

  it.each(['top', 'right', 'bottom', 'left'] as const)(
    'covers the header with a %s sheet or its overlay',
    async (side) => {
      renderInShell(
        <Sheet open>
          <SheetContent side={side}>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Choose what the chart shows.</SheetDescription>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      expectPaintedWithin(
        headerLeftEdge(),
        '[data-slot="sheet-content"], [data-slot="sheet-overlay"]',
      );
    },
  );
});

describe('a kit Dialog opened beside the shell', () => {
  it('dims the header with its overlay and draws its Close button on top', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expectPaintedWithin(centre(header()), '[data-slot="dialog-overlay"]');
    expectOnTop(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
  });
});

describe('a Sheet or Dialog given a z-index of its own', () => {
  // A site may have lifted a panel over the header itself, before the kit
  // did, or lowered one. Either way the panel stays above its own backdrop.
  it('keeps a Dialog lifted by class above its overlay', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent className="z-[1001]">
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    const dialog = screen.getByRole('dialog');
    expect(getComputedStyle(dialog).zIndex).toBe('1001');
    expectOnTop(dialog);
    expectOnTop(within(dialog).getByRole('button', { name: 'Close' }));
    expectPaintedWithin(centre(header()), '[data-slot="dialog-overlay"]');
  });

  it('keeps a Dialog lowered under the header above its overlay', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent className="z-[60]">
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expectOnTop(screen.getByRole('dialog'));
  });

  it('keeps a Sheet lifted by style above its overlay', async () => {
    renderInShell(
      <Sheet open>
        <SheetContent side="right" style={{ zIndex: 1001 }}>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    await settle();
    const sheet = screen.getByRole('dialog');
    expectOnTop(sheet);
    const close = within(sheet).getByRole('button', { name: 'Close' });
    expectOnTop(close, overlapWithHeader(close));
    expectPaintedWithin(headerLeftEdge(), '[data-slot="sheet-overlay"]');
  });
});

describe('kit popups opened just under the header', () => {
  // Each opens upward from a trigger right under the header, so it reaches
  // into the header's band.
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

  it('draws a DropdownMenu above the header', async () => {
    renderInShell(
      <DropdownMenu open>
        <DropdownMenuTrigger>Download</DropdownMenuTrigger>
        <DropdownMenuContent side="top" avoidCollisions={false}>
          <DropdownMenuItem>PNG</DropdownMenuItem>
          <DropdownMenuItem>SVG</DropdownMenuItem>
          <DropdownMenuItem>CSV</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await settle();
    const content = screen.getByRole('menu');
    expectOnTop(content, overlapWithHeader(content));
  });

  it('draws a popper Select listbox above the header', async () => {
    renderInShell(
      <Select open defaultValue="2026">
        <SelectTrigger aria-label="Year">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" side="top" avoidCollisions={false}>
          <SelectItem value="2025">2025</SelectItem>
          <SelectItem value="2026">2026</SelectItem>
          <SelectItem value="2027">2027</SelectItem>
        </SelectContent>
      </Select>,
    );
    await settle();
    const listbox = screen.getByRole('listbox');
    expectOnTop(listbox, overlapWithHeader(listbox));
  });

  it('draws a default (item-aligned) Select listbox above the header', async () => {
    // Item-aligned lists line the chosen item up with the trigger, so with
    // the last of seven chosen the list runs up into the header's band.
    const years = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];
    renderInShell(
      <Select open defaultValue="2026">
        <SelectTrigger aria-label="Year">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectItem key={year} value={year}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );
    await settle();
    const listbox = screen.getByRole('listbox');
    expectOnTop(listbox, overlapWithHeader(listbox));
  });

  it('draws a Tooltip above the header', async () => {
    renderInShell(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Info</TooltipTrigger>
          <TooltipContent side="top" avoidCollisions={false}>
            Tooltip text
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await settle();
    const content = document.querySelector('[data-slot="tooltip-content"]')!;
    expectOnTop(content, overlapWithHeader(content));
  });

  it("draws the hexagonal map's tooltip above the header", async () => {
    const { container } = renderInShell(
      <HexagonalMap
        data={[{ id: 'a', label: 'District A', value: 1, x: 0, y: 0 }]}
        config={{ showLabels: false }}
      />,
    );
    // The tooltip opens 8px above the pointer, here just under the header.
    const headerBottom = header().getBoundingClientRect().bottom;
    fireEvent.mouseEnter(container.querySelector('polygon')!, {
      clientX: 100,
      clientY: headerBottom + 2,
    });
    await settle();
    const tooltip = screen.getByText(/District A/);
    expectOnTop(tooltip, overlapWithHeader(tooltip));
  });
});

describe('kit layers opened over one another', () => {
  it('draws a Popover above the Dialog it opens from', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Change how the page looks.</DialogDescription>
          <Popover open>
            <PopoverTrigger>More</PopoverTrigger>
            <PopoverContent side="top">Popover inside a dialog.</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expectOnTop(document.querySelector('[data-slot="popover-content"]')!);
  });

  it('draws a Select listbox above the Sheet it opens from', async () => {
    renderInShell(
      <Sheet open>
        <SheetContent side="right">
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
          <Select open defaultValue="2026">
            <SelectTrigger aria-label="Year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        </SheetContent>
      </Sheet>,
    );
    await settle();
    expectOnTop(screen.getByRole('listbox'));
  });

  it('draws a Tooltip above the Dialog it opens from', async () => {
    renderInShell(
      <TooltipProvider>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Change how the page looks.</DialogDescription>
            <Tooltip open>
              <TooltipTrigger>Info</TooltipTrigger>
              <TooltipContent side="bottom">Tooltip inside a dialog</TooltipContent>
            </Tooltip>
          </DialogContent>
        </Dialog>
      </TooltipProvider>,
    );
    await settle();
    expectOnTop(document.querySelector('[data-slot="tooltip-content"]')!);
  });

  it('dims a Popover that stays open under a Dialog opened from it', async () => {
    // The Popover opens first; the Dialog opens later from inside it.
    const ui = (dialogOpen: boolean) => (
      <Popover open>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent>
          Share options for this chart.
          <Dialog open={dialogOpen}>
            <DialogContent>
              <DialogTitle>Embed</DialogTitle>
              <DialogDescription>Copy the embed code.</DialogDescription>
            </DialogContent>
          </Dialog>
        </PopoverContent>
      </Popover>
    );
    const { rerender } = renderInShell(ui(false));
    await settle();
    const popover = document.querySelector('[data-slot="popover-content"]')!;
    expectOnTop(popover);
    rerender(ui(true));
    await settle();
    expectPaintedWithin(
      centre(popover),
      '[data-slot="dialog-overlay"], [data-slot="dialog-content"]',
    );
    expectOnTop(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
  });
});

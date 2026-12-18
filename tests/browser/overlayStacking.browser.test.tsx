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
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { commands, page, userEvent } from '@vitest/browser/context';
import type { CSSProperties } from 'react';
import './stacking.css';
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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
import {
  centre,
  expectBackdropAt,
  expectOnTop,
  expectPaintedWithin,
  header,
  headerLeftEdge,
  overlapWithHeader,
  renderInShell,
  settle,
  wait,
} from './stackingHelpers';

beforeAll(async () => {
  await page.viewport(375, 812);
});

afterEach(async () => {
  cleanup();
  window.scrollTo(0, 0);
  await page.viewport(375, 812);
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
    expectBackdropAt(headerLeftEdge(), 'sheet-overlay');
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
    expectBackdropAt(centre(header()), 'dialog-overlay');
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
    expectBackdropAt(centre(header()), 'dialog-overlay');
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
    expectBackdropAt(headerLeftEdge(), 'sheet-overlay');
  });

  it('keeps a Dialog above its overlay when a media query changes its z-index', async () => {
    renderInShell(
      <Dialog open>
        <DialogContent className="z-[1200] md:z-[1050]">
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    const dialog = screen.getByRole('dialog');
    expectOnTop(dialog);
    await page.viewport(1024, 812);
    await settle();
    expect(getComputedStyle(dialog).zIndex).toBe('1050');
    expectOnTop(dialog);
    expectOnTop(within(dialog).getByRole('button', { name: 'Close' }));
  });
});

describe("a Sheet's overlay given a z-index of its own", () => {
  function overlay() {
    return document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!;
  }

  function sheetWith(props: { overlayClassName?: string; style?: CSSProperties }) {
    return (
      <Sheet open>
        <SheetContent side="right" {...props}>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
        </SheetContent>
      </Sheet>
    );
  }

  it('takes a z-index class added while the sheet is open', async () => {
    const { rerender } = renderInShell(sheetWith({}));
    await settle();
    rerender(sheetWith({ overlayClassName: 'z-10' }));
    await settle();
    expect(getComputedStyle(overlay()).zIndex).toBe('10');
    expectOnTop(screen.getByRole('dialog'));
  });

  it('takes a z-index from its own stylesheet', async () => {
    renderInShell(sheetWith({ overlayClassName: 'test-overlay-z-900' }));
    await settle();
    expect(getComputedStyle(overlay()).zIndex).toBe('900');
    expectOnTop(screen.getByRole('dialog'));
  });

  it('keeps the sheet on top with an arbitrary z-index property on the overlay', async () => {
    // tailwind-merge doesn't weigh [z-index:…] against the kit's z-[…], on
    // main as here, so the property may lose; the sheet stays on top anyway.
    renderInShell(sheetWith({ overlayClassName: '[z-index:900]' }));
    await settle();
    expectOnTop(screen.getByRole('dialog'));
  });

  it("keeps the sheet on top when the overlay's z-index class doesn't apply at this width", async () => {
    renderInShell(sheetWith({ overlayClassName: 'md:z-10', style: { zIndex: 1001 } }));
    await settle();
    const sheet = screen.getByRole('dialog');
    expectOnTop(sheet);
    const close = within(sheet).getByRole('button', { name: 'Close' });
    expectOnTop(close, overlapWithHeader(close));
  });
});

describe('a Sheet reopened while it is closing', () => {
  // The reopen race needs the real exit animations, which the kit's
  // reduced-motion rule would make instant.
  beforeAll(() => commands.setReducedMotion('no-preference'));
  afterAll(() => commands.setReducedMotion('reduce'));

  it.each([
    ['at the overlay layer', undefined],
    ['lifted by style', { zIndex: 1001 }],
  ])('stays above its overlay %s', async (_, style) => {
    const ui = (open: boolean) => (
      <Sheet open={open}>
        <SheetContent side="right" style={style}>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
        </SheetContent>
      </Sheet>
    );
    const { rerender } = renderInShell(ui(true));
    await settle();
    rerender(ui(false));
    // 200 ms in, the sheet's 300 ms slide-out is still running.
    await wait(200);
    expect(document.querySelector('[data-slot="sheet-content"]')).not.toBeNull();
    rerender(ui(true));
    await settle();
    const sheet = screen.getByRole('dialog');
    expectOnTop(sheet);
    expectOnTop(within(sheet).getByRole('button', { name: 'Close' }));
  });
});

describe('a modal Sheet or Dialog under real clicks', () => {
  // Real input through the browser, not synthetic events: the panel sits
  // inside its overlay, so a click in the panel must not count as a click
  // on the backdrop.
  it.each(['sheet', 'dialog'] as const)(
    'keeps a %s open on a click inside it and closes it from its Close button',
    async (kind) => {
      renderInShell(
        kind === 'sheet' ? (
          <Sheet defaultOpen>
            <SheetContent side="right">
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Choose what the chart shows.</SheetDescription>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog defaultOpen>
            <DialogContent>
              <DialogTitle>Share</DialogTitle>
              <DialogDescription>Copy a link to this page.</DialogDescription>
            </DialogContent>
          </Dialog>
        ),
      );
      await settle();
      const panel = screen.getByRole('dialog');
      await userEvent.click(within(panel).getByText(/Choose what|Copy a link/));
      await settle();
      expect(screen.getByRole('dialog')).toBe(panel);
      await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
      await settle();
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );

  it.each(['sheet', 'dialog'] as const)(
    'closes a %s on a click on its backdrop',
    async (kind) => {
      renderInShell(
        kind === 'sheet' ? (
          <Sheet defaultOpen>
            <SheetContent side="right">
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Choose what the chart shows.</SheetDescription>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog defaultOpen>
            <DialogContent>
              <DialogTitle>Share</DialogTitle>
              <DialogDescription>Copy a link to this page.</DialogDescription>
            </DialogContent>
          </Dialog>
        ),
      );
      await settle();
      const backdrop = document.querySelector<HTMLElement>(`[data-slot="${kind}-overlay"]`)!;
      // Just inside the backdrop's top left corner, clear of either panel.
      await userEvent.click(backdrop, { position: { x: 10, y: 10 } });
      await settle();
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );

  // The panel renders inside its overlay, so hiding the overlay would hide
  // the panel too; a transparent background is the documented way to drop
  // the dimming.
  it.each(['sheet', 'dialog'] as const)(
    'drops the dimming behind a %s with a transparent overlay and keeps it working',
    async (kind) => {
      renderInShell(
        kind === 'sheet' ? (
          <Sheet defaultOpen>
            <SheetContent side="right" overlayClassName="bg-transparent">
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Choose what the chart shows.</SheetDescription>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog defaultOpen>
            <DialogContent overlayClassName="bg-transparent">
              <DialogTitle>Share</DialogTitle>
              <DialogDescription>Copy a link to this page.</DialogDescription>
            </DialogContent>
          </Dialog>
        ),
      );
      await settle();
      const backdrop = document.querySelector<HTMLElement>(`[data-slot="${kind}-overlay"]`)!;
      expect(getComputedStyle(backdrop).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      const panel = screen.getByRole('dialog');
      expectOnTop(panel);
      expectOnTop(within(panel).getByRole('button', { name: 'Close' }));

      await userEvent.click(within(panel).getByText(/Choose what|Copy a link/));
      await settle();
      expect(screen.getByRole('dialog')).toBe(panel);

      await userEvent.click(backdrop, { position: { x: 10, y: 10 } });
      await settle();
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );

  it("scrolls the mobile menu's links with the wheel and keeps the page behind it still", async () => {
    // A short phone, so the menu's links overflow the list that holds them.
    await page.viewport(375, 420);
    renderInShell(<div style={{ height: 3000 }}>Long page</div>);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }));
    await settle();
    const menu = screen.getByRole('dialog');
    const list = within(menu)
      .getByRole('link', { name: 'Donate' })
      .closest<HTMLElement>('div[style*="overflow-y: auto"]')!;
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);

    await userEvent.hover(within(list).getAllByRole('link')[0]);
    await commands.wheel(400);
    await wait(100);
    expect(list.scrollTop).toBeGreaterThan(0);

    // The backdrop, left of the menu: the page under it must not scroll.
    const backdrop = document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!;
    await userEvent.hover(backdrop, { position: { x: 20, y: 300 } });
    await commands.wheel(400);
    await wait(100);
    expect(window.scrollY).toBe(0);
  });

  it("closes the shell's mobile menu from its Close button", async () => {
    renderInShell(null);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle navigation' }));
    await settle();
    const menu = screen.getByRole('dialog');
    await userEvent.click(within(menu).getByRole('button', { name: 'Close' }));
    await settle();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('a non-modal Sheet or Dialog', () => {
  it('draws a non-modal Sheet and its Close button above the header', async () => {
    renderInShell(
      <Sheet open modal={false}>
        <SheetContent side="right">
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    await settle();
    expect(document.querySelector('[data-slot="sheet-overlay"]')).toBeNull();
    const close = within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' });
    expectOnTop(close, overlapWithHeader(close));
  });

  it('draws a non-modal Dialog above the page', async () => {
    renderInShell(
      <Dialog open modal={false}>
        <DialogContent>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Copy a link to this page.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expect(document.querySelector('[data-slot="dialog-overlay"]')).toBeNull();
    const dialog = screen.getByRole('dialog');
    expectOnTop(dialog);
    expectOnTop(within(dialog).getByRole('button', { name: 'Close' }));
  });
});

describe("the theme's overlay variable", () => {
  afterEach(() => document.documentElement.style.removeProperty('--z-index-overlay'));

  it('sets the z-index of the kit overlays', async () => {
    // A value other than the fallback's, so this fails if a layer ignores
    // the variable.
    document.documentElement.style.setProperty('--z-index-overlay', '1234');
    renderInShell(
      <Popover open>
        <PopoverTrigger>Options</PopoverTrigger>
        <PopoverContent>Popover body.</PopoverContent>
      </Popover>,
    );
    await settle();
    const content = document.querySelector('[data-slot="popover-content"]')!;
    expect(getComputedStyle(content).zIndex).toBe('1234');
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

  it('draws a DropdownMenu submenu above the header', async () => {
    // The submenu's trigger is the menu's first item, up in the header's
    // band, and the submenu lines its top up with it.
    renderInShell(
      <DropdownMenu open>
        <DropdownMenuTrigger>Download</DropdownMenuTrigger>
        <DropdownMenuContent side="top" avoidCollisions={false}>
          <DropdownMenuSub open>
            <DropdownMenuSubTrigger>More formats</DropdownMenuSubTrigger>
            <DropdownMenuSubContent avoidCollisions={false}>
              <DropdownMenuItem>JSON</DropdownMenuItem>
              <DropdownMenuItem>Parquet</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>PNG</DropdownMenuItem>
          <DropdownMenuItem>SVG</DropdownMenuItem>
          <DropdownMenuItem>CSV</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await settle();
    const submenu = document.querySelector('[data-slot="dropdown-menu-sub-content"]')!;
    expectOnTop(submenu, overlapWithHeader(submenu));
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
  // Each inner popup opens after the layer it sits in, as when someone opens
  // it. A popup already open in the layer's first render mounts its portal
  // before the layer's own and paints under it at the same z-index.
  it('draws a Popover above the Dialog it opens from', async () => {
    const ui = (popoverOpen: boolean) => (
      <Dialog open>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Change how the page looks.</DialogDescription>
          <Popover open={popoverOpen}>
            <PopoverTrigger>More</PopoverTrigger>
            <PopoverContent side="top">Popover inside a dialog.</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    );
    const { rerender } = renderInShell(ui(false));
    await settle();
    rerender(ui(true));
    await settle();
    expectOnTop(document.querySelector('[data-slot="popover-content"]')!);
  });

  it('draws a Select listbox above the Sheet it opens from', async () => {
    const ui = (selectOpen: boolean) => (
      <Sheet open>
        <SheetContent side="right">
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Choose what the chart shows.</SheetDescription>
          <Select open={selectOpen} defaultValue="2026">
            <SelectTrigger aria-label="Year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        </SheetContent>
      </Sheet>
    );
    const { rerender } = renderInShell(ui(false));
    await settle();
    rerender(ui(true));
    await settle();
    expectOnTop(screen.getByRole('listbox'));
  });

  it('draws a Tooltip above the Dialog it opens from', async () => {
    const ui = (tooltipOpen: boolean) => (
      <TooltipProvider>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Change how the page looks.</DialogDescription>
            <Tooltip open={tooltipOpen}>
              <TooltipTrigger>Info</TooltipTrigger>
              <TooltipContent side="bottom">Tooltip inside a dialog</TooltipContent>
            </Tooltip>
          </DialogContent>
        </Dialog>
      </TooltipProvider>
    );
    const { rerender } = renderInShell(ui(false));
    await settle();
    rerender(ui(true));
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

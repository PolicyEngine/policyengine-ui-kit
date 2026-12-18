import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dialog } from '../../src/primitives/Dialog';
import { OVERLAY_LAYER } from '../../src/primitives/overlayLayer';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../../src/primitives/Sheet';

function overlay() {
  return document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!;
}

describe('SheetContent', () => {
  it('styles its overlay without passing the overlay props to the sheet', () => {
    render(
      <Sheet open>
        <SheetContent
          overlayClassName="custom-overlay"
          overlayStyle={{ zIndex: 1234 }}
          style={{ zIndex: 1235 }}
        >
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(overlay()).toHaveClass('custom-overlay', 'fixed', 'inset-0', 'bg-black/50');
    expect(overlay().style.zIndex).toBe('1234');
    const sheet = screen.getByRole('dialog');
    expect(sheet.style.zIndex).toBe('1235');
    expect(sheet).not.toHaveClass('custom-overlay');
    expect(sheet).not.toHaveAttribute('overlayclassname');
    expect(sheet).not.toHaveAttribute('overlaystyle');
  });

  it('leaves the overlay as it was without them', () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    // The overlay takes the overlay layer of the theme's z-index scale.
    expect(overlay()).toHaveClass('fixed', 'inset-0', OVERLAY_LAYER, 'bg-black/50');
    expect(overlay().getAttribute('style') ?? '').not.toMatch(/z-index/);
  });

  // jsdom has no stacking; tests/browser/ checks what a browser paints on top.
  it('renders the sheet inside its overlay, so the sheet stays above it', () => {
    render(
      <Sheet open>
        <SheetContent style={{ zIndex: 1001 }}>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(overlay()).toContainElement(screen.getByRole('dialog'));
    expect(overlay().style.zIndex).toBe('');
  });

  it('renders a non-modal sheet on its own, with no overlay', () => {
    render(
      <Sheet open modal={false}>
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(screen.getByRole('dialog')).toHaveClass(OVERLAY_LAYER);
    expect(document.querySelector('[data-slot="sheet-overlay"]')).toBeNull();
  });

  // Sheet and Dialog both wrap Radix's Dialog root, so a SheetContent can sit
  // under either. Its nearest kit root decides whether it is modal.
  it('keeps a sheet that a non-modal Dialog root holds inside a modal Sheet', () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>Outer</SheetTitle>
          <SheetDescription>Outer sheet</SheetDescription>
          <Dialog open modal={false}>
            <SheetContent>
              <SheetTitle>Inner</SheetTitle>
              <SheetDescription>Inner sheet</SheetDescription>
            </SheetContent>
          </Dialog>
        </SheetContent>
      </Sheet>,
    );

    expect(screen.getByText('Inner sheet')).toBeInTheDocument();
  });

  it('renders a sheet inside its overlay when a modal Dialog root holds it', () => {
    render(
      <Sheet open modal={false}>
        <SheetContent>
          <SheetTitle>Outer</SheetTitle>
          <SheetDescription>Outer sheet</SheetDescription>
          <Dialog open>
            <SheetContent>
              <SheetTitle>Inner</SheetTitle>
              <SheetDescription>Inner sheet</SheetDescription>
            </SheetContent>
          </Dialog>
        </SheetContent>
      </Sheet>,
    );

    expect(overlay()).toContainElement(screen.getByText('Inner sheet'));
  });

  it('keeps a z-index class set on the overlay itself', () => {
    render(
      <Sheet open>
        <SheetContent overlayClassName="md:z-[5]" style={{ zIndex: 1001 }}>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(overlay()).toHaveClass('md:z-[5]');
    expect(overlay().style.zIndex).toBe('');
  });

  it('still hands the sheet element to a ref', () => {
    let node: HTMLDivElement | null = null;
    render(
      <Sheet open>
        <SheetContent ref={(el) => void (node = el)}>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(node).toBe(screen.getByRole('dialog'));
  });

  it('runs the cleanup that a callback ref returns when the sheet unmounts', () => {
    const cleanupRef = vi.fn();
    const ref = vi.fn(() => cleanupRef);
    const { unmount } = render(
      <Sheet open>
        <SheetContent ref={ref}>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    expect(ref).toHaveBeenCalledWith(screen.getByRole('dialog'));
    unmount();
    expect(cleanupRef).toHaveBeenCalledTimes(1);
    expect(ref).not.toHaveBeenCalledWith(null);
  });
});

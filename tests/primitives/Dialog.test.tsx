import { createRef } from 'react';
import { Dialog as RadixDialog } from 'radix-ui';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../src/primitives/Dialog';
import { OVERLAY_LAYER } from '../../src/primitives/overlayLayer';

function overlay() {
  return document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
}

describe('DialogContent', () => {
  it('puts the dialog and its overlay on the overlay layer', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(overlay()).toHaveClass(OVERLAY_LAYER);
    expect(screen.getByRole('dialog')).toHaveClass(OVERLAY_LAYER);
  });

  // jsdom has no stacking; tests/browser/ checks what a browser paints on top.
  it('renders the dialog inside its overlay, so the dialog stays above it', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Dialog open>
        <DialogContent ref={ref} style={{ zIndex: 1001 }}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(overlay()).toContainElement(screen.getByRole('dialog'));
    expect(overlay()!.style.zIndex).toBe('');
    expect(ref.current).toBe(screen.getByRole('dialog'));
  });

  it('styles its overlay with overlayClassName and overlayStyle', () => {
    render(
      <Dialog open>
        <DialogContent overlayClassName="custom-overlay" overlayStyle={{ zIndex: 1234 }}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(overlay()).toHaveClass('custom-overlay');
    expect(overlay()!.style.zIndex).toBe('1234');
    const dialog = screen.getByRole('dialog');
    expect(dialog).not.toHaveClass('custom-overlay');
    expect(dialog).not.toHaveAttribute('overlayclassname');
    expect(dialog).not.toHaveAttribute('overlaystyle');
  });

  it('renders a non-modal dialog on its own, with no overlay', () => {
    render(
      <Dialog open modal={false}>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.getByRole('dialog')).toHaveClass(OVERLAY_LAYER);
    expect(overlay()).toBeNull();
  });

  it("keeps the dialog beside its overlay under a root that isn't the kit's", () => {
    render(
      <RadixDialog.Root open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </RadixDialog.Root>,
    );

    expect(overlay()).not.toContainElement(screen.getByRole('dialog'));
  });

  it('runs the cleanup that a callback ref returns when the dialog unmounts', () => {
    const cleanupRef = vi.fn();
    const ref = vi.fn(() => cleanupRef);
    const { unmount } = render(
      <Dialog open>
        <DialogContent ref={ref}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(ref).toHaveBeenCalledWith(screen.getByRole('dialog'));
    unmount();
    expect(cleanupRef).toHaveBeenCalledTimes(1);
    expect(ref).not.toHaveBeenCalledWith(null);
  });
});

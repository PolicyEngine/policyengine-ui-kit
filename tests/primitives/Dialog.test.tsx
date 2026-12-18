import { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../src/primitives/Dialog';

function overlay() {
  return document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!;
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

    expect(overlay()).toHaveClass('z-(--z-index-overlay)');
    expect(screen.getByRole('dialog')).toHaveClass('z-(--z-index-overlay)');
  });

  // jsdom computes inline styles only; tests/browser/ covers z-index classes.
  it('moves its overlay with a z-index set on the dialog, so the dialog stays on top', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Dialog open>
        <DialogContent ref={ref} style={{ zIndex: 1001 }}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    expect(overlay().style.zIndex).toBe('1001');
    expect(ref.current).toBe(screen.getByRole('dialog'));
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

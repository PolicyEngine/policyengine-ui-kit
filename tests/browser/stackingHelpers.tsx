/**
 * Helpers for the browser stacking tests: they ask the browser which element
 * is painted on top at a point, next to PolicyEngineShell's sticky header.
 */
import { expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { PolicyEngineShell } from '../../src/layout/PolicyEngineShell';

export type Point = { x: number; y: number };

export function centre(el: Element): Point {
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
export function paintedAt({ x, y }: Point): Element | null {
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

export function expectOnTop(el: Element, at: Point = centre(el)) {
  const hit = paintedAt(at);
  expect(
    hit !== null && el.contains(hit),
    `${describeEl(el)} should be on top at (${at.x}, ${at.y}), but ${describeEl(hit)} is`,
  ).toBe(true);
}

/** Expect an element matching `selector`, or inside one, on top at a point. */
export function expectPaintedWithin(at: Point, selector: string) {
  const hit = paintedAt(at);
  expect(
    hit !== null && hit.closest(selector) !== null,
    `${selector} should be on top at (${at.x}, ${at.y}), but ${describeEl(hit)} is`,
  ).toBe(true);
}

/** Expect the dimmed backdrop itself, not something inside it, on top at a point. */
export function expectBackdropAt(at: Point, slot: 'sheet-overlay' | 'dialog-overlay') {
  const hit = paintedAt(at);
  expect(
    hit?.getAttribute('data-slot') === slot,
    `the ${slot} should be on top at (${at.x}, ${at.y}), but ${describeEl(hit)} is`,
  ).toBe(true);
}

/** The shell's sticky header: the menu button's nearest sticky ancestor. */
export function header(): HTMLElement {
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
export function overlapWithHeader(el: Element): Point {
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
export function headerLeftEdge(): Point {
  const r = header().getBoundingClientRect();
  return { x: r.left + 8, y: r.top + r.height / 2 };
}

export async function settle() {
  // Let Radix position its poppers, then let any animation finish.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
export function renderInShell(ui: ReactNode) {
  const result = render(inShell(ui));
  return { ...result, rerender: (next: ReactNode) => result.rerender(inShell(next)) };
}

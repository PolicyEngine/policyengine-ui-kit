/**
 * The Tailwind class that puts a layer on the overlay step of the theme's
 * z-index scale (`zIndex.overlay` in src/theme/tokens.ts). Its fallback keeps
 * the layer above the header on a site whose CSS lacks theme.css's
 * `--z-index-overlay`, where a bare `z-(--z-index-overlay)` computes to
 * `auto`. Keep it a string literal: consumers' Tailwind finds the class by
 * scanning the kit's built JS.
 */
export const OVERLAY_LAYER = 'z-[var(--z-index-overlay,1100)]';

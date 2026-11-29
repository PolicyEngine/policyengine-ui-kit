import * as React from 'react';

function setRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) (ref as React.RefObject<T | null>).current = node;
}

/**
 * Keeps a modal's dimmed backdrop directly under its panel.
 *
 * Both default to the theme's overlay layer. A consumer who moves the panel
 * with a z-index of their own (a class, a style or their own CSS), for
 * instance to lift it over a header of theirs, would otherwise leave the
 * panel under its own backdrop, which would then cover it and take its
 * clicks. So the backdrop copies the panel's computed z-index. The backdrop
 * comes first in the DOM, so at an equal z-index the panel paints over it.
 * A z-index set on the backdrop itself (`backdropHasOwnZIndex`) wins.
 *
 * Callback refs catch the first open, when Radix mounts the portal after this
 * component renders; the layout effect catches later re-renders, such as a
 * changed className.
 */
export function useBackdropUnderPanel(
  forwardedPanelRef: React.Ref<HTMLDivElement> | undefined,
  backdropHasOwnZIndex: boolean,
) {
  const panel = React.useRef<HTMLDivElement | null>(null);
  const backdrop = React.useRef<HTMLDivElement | null>(null);

  const sync = React.useCallback(() => {
    if (backdropHasOwnZIndex || !panel.current || !backdrop.current) return;
    const z = getComputedStyle(panel.current).zIndex;
    if (z && z !== 'auto') backdrop.current.style.zIndex = z;
  }, [backdropHasOwnZIndex]);

  React.useLayoutEffect(sync);

  const backdropRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      backdrop.current = node;
      sync();
    },
    [sync],
  );

  const panelRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      panel.current = node;
      setRef(forwardedPanelRef, node);
      sync();
    },
    [forwardedPanelRef, sync],
  );

  return { panelRef, backdropRef };
}

/** Whether a class list sets a z-index utility, with or without variants. */
export function hasZIndexClass(className: string | undefined): boolean {
  return /(?:^|\s)(?:[^\s:]+:)*!?-?z-\S/.test(className ?? '');
}

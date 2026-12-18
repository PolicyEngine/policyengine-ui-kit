import * as React from 'react';

/**
 * Whether the nearest kit Sheet or Dialog root is modal. Both wrap Radix's
 * Dialog root, so a SheetContent or DialogContent can sit under either kind;
 * sharing one context lets the nearest root decide, whichever kind it is.
 * It is undefined only outside a kit root, which a site can't reach: the
 * package bundles its own Radix, so a Root from the site's radix-ui can't
 * hold kit Content.
 */
export const ModalRootContext = React.createContext<boolean | undefined>(undefined);

## [0.16.3] - 2026-12-30

### Fixed

- You can now load design tokens from `@policyengine/ui-kit/tokens` with either `import` or `require()`.
- The UK Tools menu now links to the Autumn Budget 2026, Milburn review and Scottish Budget 2027-28 dashboards.


## [0.16.2] - 2026-12-29

### Changed

- The kit now builds with Vite 8 and runs its tests with Vitest 5, with no changes needed in your app.


## [0.16.1] - 2026-12-22

### Changed

- The header's country menu now opens the other country's page without the current page's query string and fragment. `getPolicyEngineCountrySwitchUrl` still adds them when they're passed in.


## [0.16.0] - 2026-12-18

### Added

- Add a z-index scale: `zIndex` (`header: 1000`, `overlay: 1100`), exported from the package root (`import { zIndex } from '@policyengine/ui-kit'`), and the Tailwind theme variables `--z-index-header` and `--z-index-overlay`, which also give the `z-header` and `z-overlay` utilities. `DialogContent` now takes `overlayClassName` and `overlayStyle` for its dimmed overlay, as `SheetContent` does.

### Changed

- A modal `SheetContent` or `DialogContent` now renders its panel inside its dimmed overlay, so the two share one stacking context and fade together as they open and close. A z-index set on the panel (`className` or `style`) now orders it only against its own backdrop; to move a modal sheet or dialog against the rest of the page, set the z-index on the overlay with `overlayClassName` or `overlayStyle`. The overlay's opacity, display and visibility now apply to the panel too, so hiding the overlay (`hidden`, `opacity-0`) hides the sheet or dialog with it; to drop the dimming, use `overlayClassName="bg-transparent"`. A non-modal sheet or dialog has no overlay and keeps its panel on its own, as before.

### Fixed

- Sheets, dialogs, popovers, dropdown menus, selects, tooltips and the hexagonal map's tooltip now draw above `PolicyEngineShell`'s sticky header. They sat at Tailwind's `z-50`, under the header's z-index of 1000, so one opened beside the shell could hide its close button, options or text under the header, and a modal left the header undimmed. They now share one overlay layer at 1100, and fall back to 1100 on a site that imports `styles.css` without `theme.css`. Layers that open in a portal still stack in the order their portals join the page, so a select opened inside a dialog draws over the dialog; the map's tooltip and dropdown submenus render in place and stack inside their parent. The mobile header menu, which 0.13.0 lifted with a one-off z-index of 1001, now uses the same layer. A modal sheet or dialog now always draws above its own dimmed backdrop, even when reopened while it closes. `SheetOverlay` and `DialogOverlay` sit at 1100 too, so a panel built beside one by hand needs a z-index of `zIndex.overlay` (1100) to stay above it; on a site that imports `theme.css`, the `z-overlay` utility gives the same. A site with its own layers between 50 and 1100 should check how they stack against the kit's.


## [0.15.1] - 2026-12-18

### Fixed

- The Tools menu parity check now reads the main app's label and URL from policyengine.org's website header only. app-v2 deleted the calculator's pages on 2026-12-16, and with them the `MAIN_APP_LABEL` the check also read, so the check failed on every run.


## [0.15.0] - 2026-11-24

### Added

- Add 120th Congress district maps, for the Congress seated January 3, 2027.
  - `loadCongressionalDistrictsGeo` and `loadCongressionalDistrictsHex` take an optional Congress (119 or 120; 119 by default). They also accept the number as a string, and warn and load the 119th map for any other value.
  - `USDistrictChoroplethMap` takes a `congress` prop.
  - New `CongressNumber` type.
  - The 120th boundaries redraw AL, CA, FL, LA, NC, OH, TN, TX and UT from Census's 2026 TIGER/Line files and keep every other state's 119th boundaries. The block equivalency files show those states are unchanged.
  - The 120th hex map uses The Downballot's hexmap v3.2 (CC BY 4.0).
  - District IDs follow each state's new numbering. The list of IDs is the same as the 119th's because seat counts didn't change.
  - New `loadCongressionalDistrictMembers(congress = 120)` (with `CongressionalDistrictMember` and `CongressionalDistrictMembers` types) loads each district's member-elect and party, or "not yet called". It is a snapshot of race calls with its date and source revision. Only the 120th Congress has a file; other values throw.
  - `data-sources/congressional-districts/` (not packaged) has the sources, build scripts, checks, and county and tract tables.


## [0.14.0] - 2026-11-24

### Added

- Add the ACA calculator (`/us/aca-calc`) to the US Tools menu, first after the PolicyEngine app, matching policyengine.org's list.


## [0.13.0] - 2026-11-18

### Added

- Add a Tools menu to the PolicyEngine header, right after Research, built by the same rule as policyengine.org's: the PolicyEngine app first, then every calculator that works for any household under current law, sorted by label. The US menu lists CliffWatch, Coverage Compass, GiveCalc, the marriage calculator, the QBI deduction calculator, the SPM threshold calculator and the TANF calculator; the UK menu lists the marriage calculator, the student loan calculator and UK CliffWatch; other countries get no menu. Every row is a full page load, because the PolicyEngine app is on its own domain and each tool runs as its own app on policyengine.org. New exports: `policyEngineTools`, `getPolicyEngineTools`, `getPolicyEngineAppUrl`, `POLICYENGINE_APP_LABEL`, `DEFAULT_POLICYENGINE_APP_URL` and the `PolicyEngineTool`, `PolicyEngineToolLink` and `NavItemChildConfig` types. `getPolicyEngineNavItems` takes an optional app URL as its third argument, and `PolicyEngineHeader` and `PolicyEngineShell` an `appUrl` prop. `SheetContent` takes `overlayClassName` and `overlayStyle` for its dimmed overlay. `NavItemConfig` items and their dropdown rows take a new `external` flag that renders a plain link, bypassing `linkComponent` and `onNavigate`; rows inherit it from their item unless they set their own.

### Changed

- Header dropdowns now widen to fit their longest row, up to 28rem or the viewport width less 32px, instead of wrapping every row at 220px. A dropdown that would run past either edge of the viewport moves sideways to stay 16px inside it.

### Fixed

- Releases publish to npm through trusted publishing, with this repository's GitHub Actions identity, instead of a stored npm token.
- The mobile header menu now scrolls its links when they are taller than the screen, so Donate and other low items stay reachable on short phones, while the menu's title and close button stay in place. The menu and its dimmed overlay now sit above the sticky header instead of under it.


## [0.12.1] - 2026-06-10

### Fixed

- - Darken light-mode `--text-tertiary` from `#94A3B8` (~2.6:1 on white, failing WCAG AA) to `#64748B` (gray-500, 4.5:1+), so tertiary/muted text is accessible by default and consumers no longer need per-app overrides. Dark mode is unchanged (`#94A3B8` is 7.5:1 on the dark background).


## [0.12.0] - 2026-05-14

### Added

- Add `@policyengine/ui-kit/legacy/tokens.css` — CSS-side companion to the JS `legacy` shim. Mirrors the `--pe-color-*` / `--pe-font-*` / `--pe-space-*` / `--pe-radius-*` custom properties that `@policyengine/design-system@0.3.0` shipped, so consumers migrating from design-system can switch their globals.css import with a single line (`@policyengine/design-system/tokens.css` → `@policyengine/ui-kit/legacy/tokens.css`) instead of inlining hex values per repo.


## [0.10.1] - 2026-05-10

### Fixed

- Preserve PolicyEngine shell client boundaries and fix default shell navigation edge cases.


## [0.10.0] - 2026-05-10

### Added

- Add canonical PolicyEngine header, footer, and shell components for child applications.


## [0.9.1] - 2026-05-10

### Fixed

- Restore Tailwind text size utilities from `text-5xl` through `text-9xl`.


## [0.9.0] - 2026-05-09

### Added

- Consumer-style typecheck harness (`tests/consumer-types/`). Type-checks a representative consumer fixture against the *built* `dist/` surface using `moduleResolution: "bundler"`, so any regression on the export shape of the main entry, the `legacy/` subpath, or the per-feature subpaths fails CI loudly. Catches the silent `dist/<name>.js`-shadows-`dist/<name>/index.d.ts` resolution failure that 0.8.0/0.8.1 shipped before being fixed in 0.8.1/0.8.2. The PR check workflow now runs `bun run build` before `bun run test` so the harness exercises freshly-built artifacts.

### Changed

- JSDoc migration map in `src/legacy/index.ts` now flags which design-system → ui-kit mappings preserve hex values (most) and which shift them (`colors.gray[N]` → `palette.gray[N]` is Tailwind-3 → Slate; `colors.text.warning` → `--text-warning` is Mantine orange.9 → Tailwind orange-700, the latter for WCAG AA). Bulk `sed`-replace from design-system to canonical ui-kit names is unsafe for those two pairs without a visual review.

### Fixed

- `@policyengine/ui-kit/legacy` now exposes `colors.blue` (Tailwind sky 50–900) and `colors.success` (`#22C55E`), restoring parity with `@policyengine/design-system` 0.2.0/0.3.0. The snapshot copied into `src/legacy/` for 0.8.0 came from a later workspace build that had dropped both, forcing cbo-baseline-tracker and uk-spring-statement-2026 to backfill them locally. The legacy color tests now pin both values so future regressions fail CI.


## [0.8.2] - 2026-05-09

### Fixed

- `@policyengine/ui-kit/legacy` types now resolve correctly under TypeScript `bundler` resolution. Same root cause as 0.8.1's main-entry fix: `src/legacy/index.ts` re-exported `'./tokens'` and `'./charts'`, but Vite's multi-entry build emits `dist/legacy/tokens.js` and `dist/legacy/charts.js` siblings to the tsc-emitted `dist/legacy/tokens/index.d.ts` and `dist/legacy/charts/index.d.ts` folders. With both shapes on disk, TS's `bundler` resolver picks the file (no types) over the folder. Pinning to `'./tokens/index'` and `'./charts/index'` forces folder resolution.


## [0.8.1] - 2026-05-09

### Fixed

- Main-entry type re-exports now resolve from a TypeScript `bundler` consumer. Since 0.4.0 the dist/ tree contains both Vite-emitted `dist/<name>.js`/`.cjs` files and tsc-emitted `dist/<name>/index.d.ts` folders side by side. With both on disk, TypeScript's `bundler` module resolution prefers the file over the folder and reports `Module '"@policyengine/ui-kit"' has no exported member 'Badge'` (and the same for every primitive/layout/charts/visualization/inputs/display/utils/assets symbol) from the main entry. Pinning the source re-exports to the explicit `./<name>/index` folder path forces folder resolution and exposes types correctly. Subpath imports (`@policyengine/ui-kit/primitives`) were unaffected.


## [0.8.0] - 2026-05-09

### Added

- `@policyengine/ui-kit/legacy` compatibility shim that mirrors the API surface of the deprecated `@policyengine/design-system` package. Migrating from design-system is now a pure import-path rename: `@policyengine/design-system` → `@policyengine/ui-kit/legacy`, with matching subpath exports for `/tokens`, `/tokens/colors`, `/tokens/typography`, `/tokens/spacing`, and `/charts`. All legacy exports carry `@deprecated` JSDoc pointing at the canonical ui-kit equivalents (`palette`, `semanticFills`, `typography`, `namedSpacing`, `chartPalette`, etc.).


## [0.7.0] - 2026-05-09

### Added

- Contrast matrix now asserts the focus ring on background (light + dark, WCAG SC 1.4.11 non-text 3:1), dark-mode `primary-foreground` on `primary`, dark-mode `destructive-foreground` on `destructive`, and the default link color (teal-600) on background.

### Fixed

- Dark mode card surfaces are now visible. `--card`/`--popover`/`--muted` bumped from `#131820` (1.08:1 vs background — visually invisible) to `#1A2030` (1.19:1), and `--border`/`--input` bumped from `#1E293B` (1.32:1 vs background, 1.22:1 vs card) to `#334155` (1.87:1 / 1.57:1) so card surfaces and their borders are clearly distinguishable.
- Quarto SCSS `$secondary` now resolves to the secondary surface fill (`#F2F4F7`) instead of the secondary foreground (`#101828`). Bootstrap's `$secondary` is a fill color (e.g. `.btn-secondary` background), so paper renders previously got a near-black secondary button where Bootstrap expects a light gray.


## [0.6.0] - 2026-05-09

### Added

- TS canonical token source (`src/theme/tokens.ts`) with a generator (`scripts/generate-css.ts`) emitting both the CSS theme (`tokens.css`) and a Quarto SCSS theme (`quarto.scss`). Runtime tokens (`colors`, `palette`, `chartPalette`, `semanticFills`, `typography`, `radius`, `breakpoints`, `tokens`) are exported from the package root and from `@policyengine/ui-kit/tokens`.
- WCAG contrast matrix Vitest. `tests/theme/contrast.test.ts` asserts every documented foreground/background token pair clears WCAG AA at 4.5:1 in both light and dark mode. Catches accessible-color regressions before they ship.
- Dark mode tokens (`:root.dark` / `.dark { … }`) for every shadcn semantic role plus accessible-on-dark text variants. Activate by adding `class="dark"` to any ancestor element. Components and consumers' Tailwind utilities pick up the new values automatically via the `@custom-variant dark` declaration.
- Built-in `:focus-visible` outline on every interactive element and a `prefers-reduced-motion: reduce` rule that snaps animations and transitions to instant. Applied via `@layer base`, so consumers inherit them just by importing `theme.css`.
- Quarto SCSS theme export (`@policyengine/ui-kit/quarto.scss`). Maps the same hex values used in the React app to Bootstrap/Quarto SCSS variables (`$primary`, `$body-color`, etc.) so paper renders share the dashboard's palette and contrast guarantees.

### Changed

- `--destructive` bumped from `#EF4444` (red-500) to `#DC2626` (red-600) so `--destructive-foreground` (white) clears WCAG AA on the destructive fill (now 4.83:1, was 3.76:1).
- `--text-warning` bumped from `#d9480f` (Mantine orange.9, 4.30:1 on white) to `#c2410c` (Tailwind orange-700, 5.18:1 on white) to clear WCAG AA at small text sizes.


## [0.5.0] - 2026-05-09

### Added

- Add accessible text tokens (--text-warning, --text-error, --text-success) and Tailwind utilities text-warning-foreground, text-error-foreground, text-success-foreground for use on white or matching -soft / tinted fills.


## [0.4.0] - 2026-05-08

### Added

- Data adapters for constituency and local authority data transformation
- Chart loading, error, and empty state messages
- Chart utilities: tick calculation, axis width estimation, and waterfall computation
- Diverging color scales and semantic color mappings
- US congressional district choropleth map with geographic and hexagonal views, zoom/pan, tooltips, and SVG download
- Bundled GeoJSON data for US congressional districts, UK constituencies, and state legislative districts
- Expanded formatter suite for currency, percent, and compact numbers
- Generic hexagonal tile map component
- Household composition graph visualization
- Impact chart suite: decile bar chart, winners/losers, earnings comparison, and budget waterfall
- Map UI controls: MapTypeToggle, ZoomControls, and MapDownloadButton
- SelectInput chevron caret that rotates on open/close
- State legislative district map for senate and house districts using Census 2024 Cartographic Boundary Files
- UK constituency choropleth map with geographic and hexagonal views
- Publish 0.4.0 to npm — includes Header with nav/country selector/mobile menu, Footer, visualization components, impact charts, and all fixes since 0.3.1

### Changed

- Multi-entry Vite build with subpath exports and async GeoJSON loading to fix build OOM and enable modular imports
- Align gray palette with app-v2 gray scale
- Rename homeHeader to header with consolidated component names
- Darken muted-foreground from gray-500 to gray-600 for accessibility
- Refactor waterfall chart with connector lines and extracted utilities
- Double PolicyEngineWatermark width across all map components
- Dynamic y-axis layout with auto-width calculation in ChartContainer
- Updated GitHub Actions workflows for Node 24-compatible action runtimes.
- Add d3-geo as dependency

### Fixed

- Prevent direct changelog edits from bypassing pull request fragment checks while using Towncrier to build release notes
- Light gray text colors darkened for WCAG contrast
- Primitive focus ring and border color consistency for Accordion, Checkbox, Command, Input, RadioGroup, ScrollArea, Select, Spinner, Text, and Textarea


# Changelog

## [0.3.1] - 2026-03-17

### Fixed

- Fix demo site styling on Vercel by scanning source components for Tailwind classes

## [0.3.0] - 2026-03-17

### Added

- Make demo site deployable to Vercel

## [0.2.0] - 2026-03-16

### Added

- Add demo site showcasing all components with light/dark Header variants and logo gallery.

### Changed

- Align with PE design system: remove tw: prefix, adopt pe-* token naming convention, bridge @theme values to @policyengine/design-system CSS variables.

### Fixed

- Fix CI/CD workflow: drop expired PAT, use default GITHUB_TOKEN, extract scripts
- Add --access public to npm publish for scoped package



[0.3.1]: https://github.com/PolicyEngine/policyengine-ui-kit/compare/0.3.0...0.3.1
[0.3.0]: https://github.com/PolicyEngine/policyengine-ui-kit/compare/0.2.0...0.3.0
[0.2.0]: https://github.com/PolicyEngine/policyengine-ui-kit/compare/0.0.0...0.2.0
/**
 * The PolicyEngine header's Tools menu includes calculators and dashboards
 * about specific policies, bills or events.
 *
 * Each tool is its own zone on policyengine.org at `/<country>/<slug>`, so a
 * link to one must be a full page load, never a client-side transition.
 */
export interface PolicyEngineTool {
  /** Path segment after the country: the tool lives at `/<country>/<slug>`. */
  readonly slug: string;
  readonly label: string;
}

/** The Tools menu's first row, which links to the main app. */
export const POLICYENGINE_APP_LABEL = 'PolicyEngine app';

/** Where the main app lives; it serves `/<country>`. */
export const DEFAULT_POLICYENGINE_APP_URL = 'https://app.policyengine.org';

function freezeTools(
  tools: PolicyEngineTool[],
): readonly PolicyEngineTool[] {
  return Object.freeze(tools.map((tool) => Object.freeze({ ...tool })));
}

/**
 * Each country's tools, sorted by label. A country with no entry has no
 * Tools menu.
 *
 * policyengine.org builds the same menu from the `toolsMenu` labels in
 * PolicyEngine/policyengine-app-v2's `app/src/data/apps/apps.json`, which
 * ui-kit can't import. `tests/layout/toolsMenuParity.network.test.ts` fails
 * when this copy, the main app's label or its URL differ from app-v2's, so
 * change them when apps.json changes. The data is frozen because every
 * header in a bundle shares it.
 *
 * This export may move: the plan is for app-v2 and ui-kit to read one list,
 * after which this copy goes.
 */
export const policyEngineTools: Readonly<
  Partial<Record<string, readonly PolicyEngineTool[]>>
> = Object.freeze({
  us: freezeTools([
    { slug: 'aca-calc', label: 'ACA calculator' },
    { slug: 'cliffwatch', label: 'CliffWatch' },
    { slug: 'coverage-compass', label: 'Coverage Compass' },
    { slug: 'givecalc', label: 'GiveCalc' },
    { slug: 'marriage', label: 'Marriage calculator' },
    { slug: 'qbi-calculator', label: 'QBI deduction calculator' },
    { slug: 'spm-calculator', label: 'SPM threshold calculator' },
    { slug: 'tanf-calculator', label: 'TANF calculator' },
  ]),
  uk: freezeTools([
    { slug: 'autumn-budget-2026', label: 'Autumn Budget 2026 dashboard' },
    { slug: 'marriage', label: 'Marriage calculator' },
    { slug: 'milburn-review', label: 'Milburn review dashboard' },
    { slug: 'scottish-budget-2027-28', label: 'Scottish Budget 2027-28 dashboard' },
    { slug: 'uk-student-loan-calculator', label: 'Student loan calculator' },
    { slug: 'uk-cliff-watch', label: 'UK CliffWatch' },
  ]),
});

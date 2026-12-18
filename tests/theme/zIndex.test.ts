import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";

import * as kit from "../../src";
import { OVERLAY_LAYER } from "../../src/primitives/overlayLayer";
import { tokens, zIndex } from "../../src/theme";
import { cn } from "../../src/utils/cn";

const ROOT = path.resolve(__dirname, "..", "..");
const TOKENS_CSS = path.join(ROOT, "src", "theme", "tokens.css");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

describe("z-index scale", () => {
  it("puts the overlays above the header, and the header where pages expect it", () => {
    expect(zIndex.header).toBe(1000);
    expect(Number.isInteger(zIndex.overlay)).toBe(true);
    expect(zIndex.overlay).toBeGreaterThan(zIndex.header);
  });

  it("is in tokens.css as Tailwind's --z-index-* theme variables", () => {
    const css = fs.readFileSync(TOKENS_CSS, "utf8");
    const theme = css.match(/\n@theme \{([\s\S]*?)\n\}/)?.[1] ?? "";
    for (const [name, value] of Object.entries(zIndex)) {
      expect(theme).toContain(`--z-index-${name}: ${value};`);
    }
  });

  it("is exported from the package root and in the tokens aggregate", () => {
    expect(kit.zIndex).toBe(zIndex);
    expect(tokens.zIndex).toBe(zIndex);
  });
});

describe("the overlay layer class", () => {
  it("reads the theme's variable and falls back to the scale's own value", () => {
    expect(OVERLAY_LAYER).toBe(`z-[var(--z-index-overlay,${zIndex.overlay})]`);
  });

  it("gives way to a consumer's z-index class", () => {
    expect(cn(OVERLAY_LAYER, "z-10")).toBe("z-10");
  });

  it("is the only way kit source names the overlay layer", () => {
    // A bare z-(--z-index-overlay) computes to auto on a site without
    // theme.css, under the header.
    const offenders = sourceFiles(path.join(ROOT, "src")).filter((file) =>
      /z-\(--z-index-/.test(
        fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ""),
      ),
    );
    expect(offenders).toEqual([]);
  });
});

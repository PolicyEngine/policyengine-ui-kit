import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";

import * as kit from "../../src";
import { tokens, zIndex } from "../../src/theme";
import { hasZIndexClass } from "../../src/primitives/useBackdropUnderPanel";

const TOKENS_CSS = path.resolve(__dirname, "..", "..", "src", "theme", "tokens.css");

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

describe("hasZIndexClass", () => {
  it.each(["z-10", "z-[5]", "md:z-[5]", "!z-10", "-z-1", "z-(--layer)", "a z-overlay b"])(
    "finds %s",
    (className) => expect(hasZIndexClass(className)).toBe(true),
  );

  it.each([undefined, "", "fixed inset-0", "fuzz-10", "size-4", "bg-black/50"])(
    "finds none in %s",
    (className) => expect(hasZIndexClass(className)).toBe(false),
  );
});

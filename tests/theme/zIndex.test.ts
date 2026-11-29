import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";

import { tokens, zIndex } from "../../src/theme";

const TOKENS_CSS = path.resolve(__dirname, "..", "..", "src", "theme", "tokens.css");

describe("z-index scale", () => {
  it("stacks the header, then modals, popovers and tooltips over it", () => {
    const order = [zIndex.header, zIndex.modal, zIndex.popover, zIndex.tooltip];
    for (const value of order) expect(Number.isInteger(value)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(new Set(order).size).toBe(order.length);
  });

  it("keeps the header where pages built around it expect it", () => {
    expect(zIndex.header).toBe(1000);
  });

  it("is in tokens.css as Tailwind's --z-index-* theme variables", () => {
    const css = fs.readFileSync(TOKENS_CSS, "utf8");
    const theme = css.match(/\n@theme \{([\s\S]*?)\n\}/)?.[1] ?? "";
    for (const [name, value] of Object.entries(zIndex)) {
      expect(theme).toContain(`--z-index-${name}: ${value};`);
    }
  });

  it("is part of the tokens aggregate", () => {
    expect(tokens.zIndex).toBe(zIndex);
  });
});

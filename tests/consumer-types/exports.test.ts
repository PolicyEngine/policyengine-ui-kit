import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { it } from "vitest";

// Run outside Vite so Node resolves package self-references through exports.
it.each(["import", "require"])("loads the built package via %s", (mode) => {
  execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "--eval",
      `
        import assert from "node:assert/strict";
        import { statSync } from "node:fs";
        import { createRequire } from "node:module";

        const require = createRequire(import.meta.url);
        const { name, exports } = require("./package.json");
        const load = process.argv[1] === "import" ? (id) => import(id) : require;
        const root = await load(name);
        assert(exports["./tokens"]?.types, "Missing ./tokens entry");

        for (const [path, target] of Object.entries(exports)) {
          if (typeof target === "string") {
            assert(statSync(target).isFile(), target);
            continue;
          }
          assert(statSync(target.types).isFile(), target.types);
          const entry = await load(name + path.slice(1));
          if (path === "./tokens") {
            assert.deepEqual(entry.zIndex, { header: 1000, overlay: 1100 });
            for (const [key, value] of Object.entries(entry)) {
              assert(Object.hasOwn(root, key), key);
              assert.deepEqual(value, root[key], key);
            }
          }
        }
      `,
      mode,
    ],
    { cwd: resolve(__dirname, "../.."), stdio: "pipe" },
  );
});

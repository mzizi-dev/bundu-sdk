import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import {
  REACT_EXPORTS,
  REACT_SOURCES,
  reactCss,
  reactName,
  toReact,
} from "./registry-react.mjs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const { assets } = JSON.parse(read("scripts/registry-map.json"));
const path = "n7-shell/mzizi-header.tsx";

describe("toReact", () => {
  it.each([
    ["@/components/ui/sheet", "./sheet.js"],
    ["@/components/theme-toggle", "./theme-toggle.js"],
    ["@/hooks/use-mobile", "./use-mobile.js"],
    ["@/lib/icons", "./mzizi-icons.js"],
    ["@/lib/harness", "./mzizi-harness.js"],
    ["./assets/kweli-mark-dark.png", "../../assets/brand/kweli-mark-dark.png"],
    ["next/navigation", "next/navigation"],
  ])("%s -> %s", (from, to) => {
    expect(toReact(`import x from "${from}"`, path, assets)).toBe(
      `import x from "${to}"`,
    );
  });

  it("stops at a file the package does not hold", () => {
    expect(() =>
      toReact('import x from "@/components/ui/carousel"', path, assets),
    ).toThrow(/no file for @\/components\/ui\/carousel/);
  });
});

describe("the entry points", () => {
  it("are the same in package.json, and no two files share a name", () => {
    const { exports } = JSON.parse(read("packages/bundu-ui/package.json"));
    expect(
      Object.keys(exports)
        .filter((key) => /^\.\/react\/[^/]+$/.test(key))
        .sort(),
    ).toEqual(REACT_EXPORTS.map((p) => `./react/${reactName(p)}`).sort());
    expect(new Set(REACT_SOURCES.map(reactName)).size).toBe(
      REACT_SOURCES.length,
    );
  });
});

describe("styles/react.css", () => {
  it("gives every token the parts read, unless they name a fallback", () => {
    const styles = [
      "tokens.css",
      "theme.css",
      "globals.css",
      "density.css",
      "react.css",
    ]
      .map((file) => read(`packages/bundu-ui/styles/${file}`))
      .join("\n");
    // The sidebar sets its own widths, and a name that ends in a dash is built in code.
    const own = /^--(?:sidebar-width.*|.*-)$/;
    const parts = [
      ...REACT_SOURCES.map((p) => `src/react/${p.split("/").pop()}`),
      "styles/pattern/mzizi-reading-page.css",
    ];
    const missing = parts.flatMap((file) => {
      const text = read(`packages/bundu-ui/${file}`);
      // A part that sets a property in its own styles gives it itself (app-shell's widths).
      return [...text.matchAll(/var\((--[\w-]+)\)/g)]
        .map((m) => m[1])
        .filter(
          (name) =>
            !own.test(name) && !`${styles}\n${text}`.includes(`${name}:`),
        )
        .map((name) => `${file}: ${name}`);
    });
    expect(missing).toEqual([]);
  });

  it("stops when the registry drops a state or a token", () => {
    expect(() => reactCss("", "")).toThrow(/no data-open variant/);
    const css = read("packages/bundu-ui/styles/react.css");
    expect(() => reactCss(css, "")).toThrow(/0 values for --sidebar/);
  });
});

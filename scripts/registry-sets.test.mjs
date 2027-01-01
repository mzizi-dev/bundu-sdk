import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

import { buildSets, exportsOf } from "./registry-sets.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const item = (name) => [
  name,
  { name, files: [{ path: `components/registry/n6-pages/${name}.tsx` }] },
];
const input = (over = {}) => ({
  sets: {
    $comment: "not a set",
    work: { title: "Work", description: "Tasks.", parts: ["task", "menu"] },
  },
  items: new Map([item("task"), item("menu")]),
  astroParts: new Set(["task"]),
  astro: new Map([["task.astro", "src/app/Task.astro"]]),
  react: new Set(["task.tsx", "menu.tsx"]),
  sources: new Map([
    ["src/app/Task.astro", `import { a } from "../state";`],
    ["src/state.ts", "// styles/pattern/work.css"],
    ["src/react/task.tsx", "export { Task, type Row };\nexport const A = 1"],
    [
      "src/react/menu.tsx",
      "// styles/pattern/menu.css, styles/pattern/tokens.css\nexport interface Row {}\nexport function Menu() {}",
    ],
  ]),
  styles: new Set(["work.css", "menu.css"]),
  ...over,
});
const body = (outputs, path) => outputs.find((o) => o.path === path)?.body;

describe("the sets in the packages", () => {
  it("takes every part the list names, and the styles each part reads", () => {
    const out = buildSets(input());
    expect(out).toHaveLength(3);
    expect(body(out, "src/sets/work.ts")).toContain(
      'export { default as Task } from "../app/Task.astro";',
    );
    expect(body(out, "src/react/sets/work.ts")).toContain(
      'export * from "../task.js";\nexport * from "../menu.js";',
    );
    expect(body(out, "styles/sets/work.css")).toMatch(
      /@import "\.\.\/pattern\/menu\.css";\n@import "\.\.\/pattern\/work\.css";\n$/,
    );
  });

  it("gives a name two parts use to the first of them", () => {
    expect(body(buildSets(input()), "src/react/sets/work.ts")).toContain(
      'export type { Row } from "../task.js";',
    );
  });

  it.each([
    ["an Astro build", { astro: new Map() }, "task.astro"],
    ["a React build", { react: new Set(["task.tsx"]) }, "menu.tsx"],
    ["a stylesheet", { styles: new Set(["work.css"]) }, "menu.css"],
    ["an item", { items: new Map([item("task")]) }, "no menu"],
  ])("stops when the package lacks %s", (_what, over, says) => {
    expect(() => buildSets(input(over))).toThrow(says);
  });

  it("reads the names a part exports", () => {
    expect(
      [...exportsOf("export { a as B, type C }\nexport type D = 1")].sort(),
    ).toEqual([
      ["B", false],
      ["C", true],
      ["D", true],
    ]);
  });

  it("has an entry point for every set and each of its builds", () => {
    const pkg = JSON.parse(
      readFileSync(join(ROOT, "packages/bundu-ui/package.json"), "utf8"),
    ).exports;
    const sets = Object.keys(pkg).flatMap(
      (k) => /^\.\/sets\/([a-z-]+)$/.exec(k)?.[1] ?? [],
    );
    expect(sets.length).toBeGreaterThan(0);
    for (const set of sets) {
      expect(pkg[`./sets/${set}.css`]).toBe(`./styles/sets/${set}.css`);
      expect(pkg[`./react/sets/${set}`].import).toBe(
        `./dist/react/sets/${set}.js`,
      );
    }
  });
});

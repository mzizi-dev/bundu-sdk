/**
 * The sets in the packages: one import for a whole set of parts, such as
 * `@bundu/ui/sets/payments`. Pure, no I/O: scripts/sync-registry.mjs reads and
 * writes, registry-sets.test.mjs pins the rules.
 *
 * What is in a set is not decided here. The one list is `lib/sets.json` in the
 * Mzizi registry, the same list `mz add <set>` installs from, so a set is the
 * same whether an app takes it with `mz add` or from a package. Each set is
 * built from the parts @bundu/ui already ships:
 *
 * - `src/sets/<set>.ts`, the Astro parts: `@bundu/ui/sets/<set>`
 * - `src/react/sets/<set>.ts`, the React parts: `@bundu/ui/react/sets/<set>`
 * - `styles/sets/<set>.css`, the look they read: `@bundu/ui/sets/<set>.css`
 *
 * A part with a build in the registry and none in the packages stops the sync,
 * so the two can't drift apart.
 */
import { posix } from "node:path";

const stem = (path) => posix.basename(path).replace(/\.[a-z]+$/, "");
const SET = /^[a-z][a-z-]*$/;
const STYLES = /styles\/pattern\/([a-z0-9-]+\.css)/g;
/** The registry's tokens. An app has them already, as `@bundu/ui/styles/tokens.css`. */
const TOKENS = "tokens.css";
const RELATIVE = /(?:\bfrom\s*|\bimport\s*)["'](\.{1,2}\/[^"']+)["']/g;

/** The stylesheets a file and the files it imports say they read. */
function stylesOf(file, sources, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const text = sources.get(file) ?? "";
  const own = [...text.matchAll(STYLES)].map((m) => m[1]);
  const used = [...text.matchAll(RELATIVE)].flatMap(([, spec]) => {
    const at = posix.join(posix.dirname(file), spec).replace(/\.js$/, "");
    const hit = [at, `${at}.ts`, `${at}.tsx`, `${at}.astro`].find((p) =>
      sources.has(p),
    );
    return hit ? stylesOf(hit, sources, seen) : [];
  });
  return [...own, ...used];
}

const DECLARED =
  /^export (?:async )?(const|function|class|interface|type|enum) (\w+)/gm;
const LISTED = /^export (type )?\{([^}]*)\}/gm;

/** The names a React part exports, and whether each is only a type. */
export function exportsOf(text) {
  const names = new Map();
  for (const [, kind, name] of text.matchAll(DECLARED))
    names.set(name, kind === "interface" || kind === "type");
  for (const [, allTypes, list] of text.matchAll(LISTED))
    for (const entry of list.replace(/\/\/.*$/gm, "").split(",")) {
      const [, type, name] =
        /^\s*(type\s+)?(?:\w+\s+as\s+)?(\w+)\s*$/.exec(entry) ?? [];
      if (name) names.set(name, Boolean(allTypes || type));
    }
  // `interface A {}` and then `export { type A }` is one name.
  names.delete("default");
  return names;
}

/** Two parts of a set can use one name: the set gives it to the part that comes first. */
function shared(files, sources) {
  const first = new Map();
  const twice = new Map();
  for (const file of files)
    for (const [name, type] of exportsOf(sources.get(file)))
      if (first.has(name)) twice.set(name, first.get(name));
      else first.set(name, { file, type });
  return [...twice].map(
    ([name, { file, type }]) =>
      `export ${type ? "type " : ""}{ ${name} } from "../${stem(file)}.js";\n`,
  );
}

/**
 * @param sets      `lib/sets.json` from the registry
 * @param items     the items of the registry's `registry.json`, by name
 * @param astroParts  the registry items with an Astro build (its `contracts/index.json`)
 * @param astro     registry file name -> the @bundu/ui file built from it (`src/...`)
 * @param react     registry file names built to `src/react/`
 * @param sources   @bundu/ui file -> its text
 * @param styles    the files in @bundu/ui's `styles/pattern/`
 */
export function buildSets({
  sets,
  items,
  astroParts,
  astro,
  react,
  sources,
  styles,
}) {
  const outputs = [];
  const missing = [];
  for (const [set, { title, description, parts }] of Object.entries(sets)) {
    if (set.startsWith("$")) continue;
    if (!SET.test(set)) throw new Error(`refusing set name ${set}`);
    const inAstro = [];
    const inReact = [];
    for (const part of parts) {
      const item = items.get(part);
      if (!item) {
        missing.push(`${set}: the registry has no ${part}`);
        continue;
      }
      const file = astro.get(`${part}.astro`);
      if (file) inAstro.push(file);
      else if (astroParts.has(part))
        missing.push(`${set}: ${part}.astro (registry-map.json)`);
      const tsx = item.files.find((f) => f.path.endsWith(".tsx"))?.path;
      if (!tsx) continue;
      const name = posix.basename(tsx);
      if (react.has(name)) inReact.push(`src/react/${name}`);
      else missing.push(`${set}: ${tsx} (registry-react.mjs)`);
    }
    const head = `The ${title} set: ${description}`;
    const from =
      "Built by `pnpm registry:sync` from the registry's lib/sets.json.";
    outputs.push({
      path: `src/sets/${set}.ts`,
      body: `/**\n * ${head}\n * ${from}\n */\n${inAstro
        .map(
          (f) => `export { default as ${stem(f)} } from "../${f.slice(4)}";\n`,
        )
        .join("")}`,
    });
    const lines = shared(inReact, sources);
    if (inReact.length)
      outputs.push({
        path: `src/react/sets/${set}.ts`,
        body: `/**\n * ${head}\n * ${from}\n */\n${inReact
          .map((f) => `export * from "../${stem(f)}.js";\n`)
          .join(
            "",
          )}${lines.length ? `// Two parts use these names. Here each is the first one's.\n${lines.join("")}` : ""}`,
      });
    const look = new Set(
      [...inAstro, ...inReact].flatMap((f) => stylesOf(f, sources)),
    );
    look.delete(TOKENS);
    for (const name of look)
      if (!styles.has(name))
        missing.push(`${set}: styles/pattern/${name} (sync-registry.mjs)`);
    outputs.push({
      path: `styles/sets/${set}.css`,
      body: `/*\n * ${head}\n * ${from}\n */\n${[...look]
        .sort()
        .map((name) => `@import "../pattern/${name}";\n`)
        .join("")}`,
    });
  }
  if (missing.length)
    throw new Error(
      `the packages do not hold all of these sets:\n  ${missing.join("\n  ")}`,
    );
  return outputs;
}

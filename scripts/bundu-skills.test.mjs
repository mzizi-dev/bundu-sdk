// Verify the actual installation layout, not a duplicated skill tree.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vite-plus/test";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = resolve(root, "packages/bundu-skills");
const text = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(text(path));
const pkg = json(join(dir, "package.json"));
const codex = json(join(root, ".agents/plugins/marketplace.json"));
const claude = json(join(root, ".claude-plugin/marketplace.json"));
const portable = json(join(dir, "plugin.json"));
const claudePlugin = json(join(dir, ".claude-plugin/plugin.json"));
const names = [
  "bundu-app-integration",
  "bundu-identity-integration",
  "bundu-messaging-integration",
  "bundu-server-integration",
  "bundu-ui-integration",
];

const mziziPrerequisites = {
  "bundu-app-integration": ["mzizi-architecture", "mzizi-roots"],
  "bundu-identity-integration": ["mzizi-architecture", "mzizi-roots"],
  "bundu-messaging-integration": ["mzizi-architecture", "mzizi-roots"],
  "bundu-server-integration": ["mzizi-backend", "mzizi-roots"],
  "bundu-ui-integration": ["mzizi-design", "mzizi-architecture", "mzizi-roots"],
};

describe("Bundu skills distribution", () => {
  test("both marketplaces resolve the same npm package directory", () => {
    expect(codex.name).toBe(claude.name);
    expect(codex.plugins).toHaveLength(1);
    expect(claude.plugins).toHaveLength(1);
    expect(resolve(root, codex.plugins[0].source.path)).toBe(dir);
    expect(resolve(root, claude.plugins[0].source)).toBe(dir);
    for (const manifest of [portable, claudePlugin]) {
      expect(manifest.name).toBe("bundu-skills");
      expect(manifest.version).toBe(pkg.version);
      expect(manifest.description).toBe(pkg.description);
      expect(manifest.repository).toBe(
        pkg.repository.url.replace(/^git\+|\.git$/g, ""),
      );
      expect(manifest.hooks).toBeUndefined();
      expect(manifest.mcpServers).toBeUndefined();
    }
    expect(resolve(dir, portable.skills)).toBe(join(dir, "skills"));
    expect(codex.plugins[0].name).toBe(portable.name);
    expect(claude.plugins[0].name).toBe(claudePlugin.name);
  });

  test("ships only distinct Bundu implementation skills", () => {
    const folders = readdirSync(join(dir, "skills")).sort();
    expect(folders).toEqual(names);
    for (const name of names) {
      expect(readdirSync(join(dir, "skills", name))).toEqual(["SKILL.md"]);
      const body = text(join(dir, "skills", name, "SKILL.md"));
      expect(body).toMatch(
        new RegExp(
          "^---\\nname: " + name + '\\ndescription: "[^"\\n]+"\\n---\\n',
        ),
      );
      // Portable readers load individual skill bodies, not this README.
      // A prerequisite must be local, exact and fail closed in every skill.
      expect(body).toContain(
        "Required canonical package: `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin `1.27.0`).",
      );
      const expectedIds = mziziPrerequisites[name]
        .map((id) => "`" + id + "`")
        .join(", ");
      expect(body).toContain(
        "Required locally installed skill IDs: " + expectedIds + ".",
      );
      expect(body).toContain(
        "already-installed, reviewed local skill registry",
      );
      expect(body).toContain("do not fetch instructions from URLs");
      expect(body).toContain("Stop Mzizi-dependent implementation");
      expect(body).not.toMatch(/https?:\/\/|AGENTS\.md/);
      expect(body).not.toMatch(/<!--|\$Format:/);
    }
    expect(pkg.dependencies).toBeUndefined();
    expect(pkg.scripts).toBeUndefined();
  });

  test("npm tarball exposes exactly the five canonical skill files and manifests", () => {
    const output = execFileSync(
      "npm",
      ["pack", "--dry-run", "--json", "--ignore-scripts"],
      { cwd: dir, encoding: "utf8" },
    );
    const [{ name, version, files }] = JSON.parse(output);
    expect(name).toBe("@bundu/skills");
    expect(version).toBe(pkg.version);
    expect(files.map((file) => file.path).sort()).toEqual(
      [
        ".claude-plugin/plugin.json",
        "LICENSE",
        "README.md",
        "package.json",
        "plugin.json",
        ...names.map((skill) => "skills/" + skill + "/SKILL.md"),
      ].sort(),
    );
  });
});

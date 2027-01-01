// The React parts as npm ships them: dist/react/, reached through the package's own exports.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement as h, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/places" }));

const PKG = fileURLToPath(new URL("..", import.meta.url));
const names = Object.keys(
  JSON.parse(readFileSync(`${PKG}package.json`, "utf8")).exports,
).flatMap((key) => /^\.\/react\/([^/]+)$/.exec(key)?.[1] ?? []);
const sets = Object.keys(
  JSON.parse(readFileSync(`${PKG}package.json`, "utf8")).exports,
).flatMap((key) => /^\.\/react\/sets\/(.+)$/.exec(key)?.[1] ?? []);
const load = (name: string): Promise<Record<string, ComponentType<never>>> =>
  import(`../dist/react/${name}.js`);
const draw = (part: unknown, props: object, ...children: unknown[]) =>
  renderToString(h(part as ComponentType<object>, props, ...(children as [])));

describe("@bundu/ui/react", () => {
  it.each(names)("%s loads and has types", async (name) => {
    expect(Object.keys(await load(name)).length).toBeGreaterThan(0);
    expect(readdirSync(`${PKG}dist/react`)).toContain(`${name}.d.ts`);
  });

  it.each(sets)("the %s set loads, and holds its parts", async (set) => {
    const all = Object.keys(await import(`../dist/react/sets/${set}.js`));
    const files = readFileSync(
      `${PKG}dist/react/sets/${set}.js`,
      "utf8",
    ).matchAll(/export \* from "\.\.\/(.+)\.js"/g);
    for (const [, file] of files)
      expect(all).toEqual(
        expect.arrayContaining(
          Object.keys(await load(file)).filter((name) => name !== "default"),
        ),
      );
  });

  it("keeps the client mark on the parts that need it", () => {
    for (const name of ["mzizi-header", "mzizi-bottom-nav", "sidebar"])
      expect(
        readFileSync(`${PKG}dist/react/${name}.js`, "utf8").startsWith(
          '"use client"',
        ),
        name,
      ).toBe(true);
  });

  it("draws the whole frame on a server, and marks the page being shown", async () => {
    const [
      { MziziHeader },
      sidebar,
      { MziziSidebar },
      nav,
      { TooltipProvider },
    ] = await Promise.all(
      [
        "mzizi-header",
        "sidebar",
        "mzizi-sidebar",
        "mzizi-bottom-nav",
        "tooltip",
      ].map(load),
    );
    const { Home } = await load("mzizi-icons");
    const item = { label: "Places", href: "/places", icon: Home };
    const html = draw(
      TooltipProvider,
      {},
      h(
        sidebar.SidebarProvider as ComponentType<object>,
        {},
        h(MziziSidebar as ComponentType<object>, {
          appName: "Kweli",
          sections: [{ items: [item] }],
        }),
        h(MziziHeader as ComponentType<object>, { appName: "Kweli" }),
        h(nav.MziziBottomNav as ComponentType<object>, {
          items: [{ id: "places", ...item }],
        }),
      ),
    );
    expect(html).toContain("Kweli");
    expect(html.match(/aria-current="page"/g)?.length).toBeGreaterThanOrEqual(
      2,
    );
  });

  it("draws settings rows inside a reading page", async () => {
    const { MziziPageBody } = await load("mzizi-reading-page");
    const { SettingsSection, SettingsLinkRow } = await load("settings-layout");
    const html = draw(
      MziziPageBody,
      { title: "Settings" },
      h(
        SettingsSection as ComponentType<object>,
        { title: "Reading", rows: true },
        h(SettingsLinkRow as ComponentType<object>, {
          href: "/language",
          label: "Language",
        }),
      ),
    );
    expect(html).toContain('href="/language"');
    expect(html).toContain("<h1");
  });
});

/**
 * What `@bundu/ui/react/*` takes from the Mzizi registry: the React builds of the shared frame
 * (header, sidebar, phone menu, footer), the reading page, the discover parts and the settings
 * rows, for apps that are not built with Astro. Pure, no I/O: scripts/sync-registry.mjs reads
 * and writes, registry-react.test.mjs pins the rules.
 *
 * Every file keeps its registry name in one folder, `src/react/`, so an install path in a
 * registry `.tsx` (`@/components/ui/sheet`, `@/lib/icons`) becomes `./<name>.js`, and a brand
 * image becomes the one the package already ships in `assets/`.
 *
 * REACT_EXPORTS are the entry points an app imports. REACT_PARTS are the files those need; they
 * have no entry point of their own, so they can change without a breaking release.
 */
import { posix } from "node:path";

import { declarations } from "./registry-density.mjs";

/** Under components/registry/ in the registry. Each is `@bundu/ui/react/<name>`. */
export const REACT_EXPORTS = [
  // The frame.
  "n7-shell/app-shell.tsx",
  "n7-shell/app-side-nav.tsx",
  "n7-shell/mzizi-header.tsx",
  "n7-shell/mzizi-sidebar.tsx",
  "n2-primitives/sidebar.tsx",
  "n2-primitives/tooltip.tsx", // its TooltipProvider goes round the sidebar
  "n7-shell/mzizi-bottom-nav.tsx",
  "n7-shell/mzizi-footer.tsx",
  "n7-shell/mzizi-update-prompt.tsx",
  "n7-shell/app-switcher.tsx",
  "n7-shell/theme-toggle.tsx",
  "n7-shell/app-notice.tsx",
  "n7-shell/app-account-panel.tsx",
  "n7-shell/app-tab-nav.tsx",
  "n5-resilience/mzizi-connection-notice.tsx",
  "n5-resilience/mzizi-error-page.tsx",
  "n3-brand/app-brand-mark.tsx",
  "n3-brand/site-mineral-strip.tsx",
  // Pages to read, and rows to set things with.
  "n6-pages/mzizi-reading-page.tsx",
  "n2-primitives/settings-layout.tsx",
  // The profile and settings pages, with the same markup as app/ProfilePage and its rows.
  "n13-identity/mzizi-profile-page-layout.tsx",
  "n13-identity/mzizi-profile-card.tsx",
  "n13-identity/mzizi-profile-tabs.tsx",
  "n13-identity/mzizi-profile-parts.tsx",
  "n13-identity/mzizi-profile-words.tsx",
  "n13-identity/mzizi-settings-group.tsx",
  "n13-identity/mzizi-settings-row.tsx",
  // Work: a search box, tasks, a panel beside the page and a menu.
  "n6-pages/mzizi-search-field.tsx",
  "n6-pages/mzizi-task-item.tsx",
  "n6-pages/mzizi-plugin-item.tsx",
  "n6-pages/mzizi-task-column.tsx",
  "n6-pages/mzizi-side-panel.tsx",
  "n6-pages/mzizi-action-menu.tsx",
  "n6-pages/mzizi-icon-picker.tsx",
  "n6-pages/mzizi-copy-button.tsx",
  "n6-pages/app-empty-state.tsx",
  // A chat: a message, the box it is written in and the list "/" opens.
  "n6-pages/mzizi-chat-message.tsx",
  "n6-pages/mzizi-message-box.tsx",
  "n6-pages/mzizi-pick-list.tsx",
  "n3-brand/mzizi-conversation-row.tsx",
  "n2-primitives/typing-indicator.tsx",
  // Paying: what for, how, how it is going and the receipt.
  "n2-primitives/order-summary.tsx",
  "n2-primitives/payment-method-picker.tsx",
  "n2-primitives/payment-status.tsx",
  "n2-primitives/payment-receipt.tsx",
  // Browsing.
  "n6-pages/discover-section.tsx",
  "n6-pages/discover-result-grid.tsx",
  "n6-pages/discover-search.tsx",
  "n6-pages/discover-category-chip.tsx",
  "n6-pages/discover-category-chips.tsx",
  "n6-pages/discover-card.tsx",
  "n6-pages/discover-detail-hero.tsx",
  "n6-pages/discover-meta-list.tsx",
  "n6-pages/discover-detail-actions.tsx",
  "n3-brand/mzizi-event-card.tsx",
  "n3-brand/mzizi-rsvp-button.tsx",
  "n3-brand/mzizi-ticket-card.tsx",
  "n3-brand/mzizi-place-card.tsx",
  "n3-brand/mzizi-cover-header.tsx",
  // Trust.
  "n3-brand/mzizi-trust-meter.tsx",
  "n4-safety/mzizi-trust-gate.tsx",
  "n3-brand/mzizi-verified-badge.tsx",
  "n6-pages/app-tier-status.tsx",
  // Icons.
  "n1-tokens/mzizi-icons.tsx",
];

/** Under components/registry/ in the registry. Used by the files above, not exported. */
export const REACT_PARTS = [
  "n13-identity/mzizi-identity.ts",
  "n2-primitives/app-money.tsx",
  "n2-primitives/button.tsx",
  "n2-primitives/input.tsx",
  "n2-primitives/markdown-parse.ts",
  "n2-primitives/money.ts",
  "n2-primitives/payment-parts.ts",
  "n2-primitives/popover.tsx",
  "n2-primitives/project-icons.ts",
  "n2-primitives/separator.tsx",
  "n2-primitives/sheet.tsx",
  "n2-primitives/site-icon.tsx",
  "n2-primitives/site-icons.ts",
  "n2-primitives/skeleton.tsx",
  "n2-primitives/switch.tsx",
  "n2-primitives/ui-utils.ts",
  "n2-primitives/ui-variants.ts",
  "n2-primitives/use-mobile.ts",
  "n2-primitives/utils.ts",
  "n3-brand/mzizi-harness.tsx",
  "n3-brand/mzizi-trust-tier-data.ts",
  "n3-brand/mzizi-trust-tiers.ts",
  "n5-resilience/mzizi-status-words.ts",
  "n6-pages/discover-open-in-app.tsx",
  "n6-pages/discover-open-link.ts",
  "n6-pages/mzizi-message-receipt.ts",
  "n6-pages/mzizi-pick-list-control.ts",
  "n6-pages/mzizi-plugin-state.ts",
  "n6-pages/mzizi-task-state.ts",
  "n7-shell/app-nav.ts",
];

export const REACT_SOURCES = [...REACT_EXPORTS, ...REACT_PARTS];

/** `n7-shell/mzizi-header.tsx` -> `mzizi-header`. */
export const reactName = (path) => posix.basename(path).replace(/\.tsx?$/, "");

/** Install paths whose last part is not the registry file's name. */
const RENAMED = {
  "@/lib/icons": "mzizi-icons",
  "@/lib/harness": "mzizi-harness",
};

const SPECIFIER = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])((?:@\/|\.)[^"'\n]+)\2/g;
const names = new Set(REACT_SOURCES.map(reactName));

/** The registry file's text with its imports as `src/react/` has them. */
export function toReact(source, registryPath, assets) {
  const missing = [];
  const out = source.replace(SPECIFIER, (whole, lead, q, spec) => {
    const asset = /^\.\/(assets\/[A-Za-z0-9._-]+)$/.exec(spec)?.[1];
    if (asset && assets[asset]?.package === "bundu-ui")
      return `${lead}${q}../../${assets[asset].path}${q}`;
    const name =
      RENAMED[spec] ??
      /^(?:@\/(?:components\/ui|components|lib|hooks)|\.)\/([a-z0-9-]+)$/.exec(
        spec,
      )?.[1];
    if (name && names.has(name)) return `${lead}${q}./${name}.js${q}`;
    missing.push(spec);
    return whole;
  });
  if (missing.length) {
    throw new Error(
      `${registryPath}: @bundu/ui/react has no file for ${missing.join(", ")} (add it to scripts/registry-react.mjs)`,
    );
  }
  return out;
}

/** The colours `--color-<name>` the React parts use as classes and @bundu/ui's theme has not. */
const SIDEBAR = [
  "sidebar",
  "sidebar-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
];

/**
 * styles/react.css: what the React parts read that theme.css and globals.css do not carry.
 *
 * - The state variants (`data-checked:`, `data-open:`, `data-active:`), from the registry's
 *   styles/globals.css. Radix writes `data-state="checked"`; Tailwind alone reads `data-checked:`
 *   as an attribute nothing sets, so a switch would have no track.
 * - The sidebar's colours and the card radius, from its mzizi-tokens-globals.css. The colours
 *   point at roles @bundu/ui has, so they follow its themes and brands.
 */
export function reactCss(globalsCss, tokensCss) {
  const variants = globalsCss.match(/^@custom-variant data-.+;$/gm) ?? [];
  for (const state of ["open", "closed", "active", "checked", "unchecked"])
    if (!variants.some((v) => v.startsWith(`@custom-variant data-${state} `)))
      throw new Error(`styles/globals.css has no data-${state} variant`);

  const all = declarations(tokensCss);
  const only = (name) => {
    const values = new Set(
      all.filter((d) => d.name === name).map((d) => d.value),
    );
    if (values.size !== 1)
      throw new Error(
        `tokens have ${values.size} values for ${name}; react.css needs exactly one`,
      );
    return [...values][0];
  };
  /** A role whose light and dark values are another role's: written as that role, so it follows its themes. */
  const LIKE = { "sidebar-accent": "secondary" };
  const role = (name) => {
    if (!LIKE[name]) return only(`--${name}`);
    const values = (n) =>
      all
        .filter((d) => d.name === n)
        .map((d) => d.value)
        .join(" | ");
    if (values(`--${name}`) !== values(`--${LIKE[name]}`))
      throw new Error(`--${name} no longer has the values of --${LIKE[name]}`);
    return `var(--${LIKE[name]})`;
  };
  /** Follows `var(--x)` to the value at the end of it. */
  const resolve = (value) => {
    const next = /^var\((--[a-z0-9-]+)\)$/.exec(value)?.[1];
    return next ? resolve(only(next)) : value;
  };

  return `/* Generated by \`pnpm registry:sync\` from the Mzizi registry (scripts/registry-react.mjs).
   What @bundu/ui/react/* reads that theme.css and globals.css do not carry. Import it after them. */
${variants.join("\n")}

@theme inline {
${SIDEBAR.map((n) => `  --color-${n}: var(--${n});`).join("\n")}
}

:root,
.dark,
[data-theme="dark"] {
${SIDEBAR.map((n) => `  --${n}: ${role(n)};`).join("\n")}
}

:root {
  --radius-card: ${resolve("var(--radius-card)")};
}

/* A border with no colour class takes the border role, not the text colour. */
@layer base {
  :where([data-slot], [data-slot] *) {
    border-color: var(--border);
  }
}
`;
}

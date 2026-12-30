// Vite+ configuration: the org's standard check, lint and format settings.
// See nyuchi/.github/.github/workflows/reusable-vite-plus.yml.
import { defineConfig } from "vite-plus";

export default defineConfig({
  // `vp check` reads ONLY this block, not .oxfmtrc.json. These values mirror
  // nyuchi/.github/.oxfmtrc.json, which the org-required `vite-plus / fmt`
  // job uses on Markdown and JSON. Keep the two identical: two formatters
  // with different settings on one file can never both pass.
  fmt: {
    printWidth: 80,
    proseWrap: "preserve",
    tabWidth: 2,
    useTabs: false,
    endOfLine: "lf",
    trailingComma: "all",
    sortPackageJson: false,
    // A stopgap. This file is written by `pnpm registry:sync` and held byte
    // for byte by `registry:check`, so it can't be reformatted here, and the
    // registry doesn't run a formatter over it (no semicolons, long lines),
    // unlike the other synced modules. The fix belongs at the source: the
    // registry PR that formats components/registry/n2-primitives/
    // markdown-parse.ts (it also fixes parser bugs found in review of
    // mzizi-dev/packages-npm#55). Once a pin carries it, drop this entry and
    // run `pnpm registry:sync`.
    // qr-matrix.ts is the same case: synced byte for byte from the registry's
    // components/registry/n2-primitives/qr-matrix.ts (no semicolons), so it
    // is formatted at the source or not at all.
    // mzizi-registry 4.16.0 (c68d3c3) adds three more of the same: money.ts
    // and mzizi-trust-tier-data.ts are new, and ui-utils.ts (src/lib/utils.ts)
    // gains exactPattern and initialsOf, all without semicolons. Drop these
    // three once the registry formats n2-primitives/money.ts,
    // n2-primitives/ui-utils.ts and n3-brand/mzizi-trust-tier-data.ts.
    // test/contract-runner.ts is the same case: synced byte for byte from the
    // registry's contract runner, which gained about 190 lines at registry
    // 4.25.0 (the spacing floor, mzizi-registry#622) in the registry's own
    // style (no semicolons, long lines). Drop this entry once the registry
    // formats contracts/runner.ts and a pin carries it.
    // The registry pin move to f1acd08 adds two more: device-code-format.ts
    // and qr-code.ts, synced for DeviceCode.astro (contract ui/device-code,
    // which the registry lists as a @bundu/ui export) without semicolons.
    // Drop them once the registry formats n2-primitives/device-code-format.ts
    // and n2-primitives/qr-code.ts. styles/pattern/*.css are synced byte
    // for byte too (the button's floor and look), so they are not reformatted.
    // styles/density.css is derived by `pnpm registry:sync` from the registry's
    // stylesheet (scripts/registry-density.mjs) and held byte for byte by
    // `registry:check`, so it is not reformatted here.
    // icons.ts (registry n2-primitives/site-icons.ts) is the same case from the
    // 2026-12-22 pin: one path line over 80 columns. Drop it once the registry
    // wraps that line. app/identity.ts (registry n13-identity/mzizi-identity.ts)
    // is synced without semicolons, as in @bundu/identity.
    //
    // Every .astro file outside src/starlight is synced from the registry too
    // (scripts/registry-map.json) and held byte for byte by `registry:check`.
    // vite-plus 1.11.1 is the first version that formats .astro files.
    // src/starlight is written here, so it is formatted.
    // app/nav.ts (registry n7-shell/app-nav.ts) has six lines over 80
    // columns from 4.84.0. Drop it once the registry wraps them.
    ignorePatterns: [
      "packages/bundu-ui/src/app/nav.ts",
      "packages/bundu-ui/src/*.astro",
      "packages/bundu-ui/src/{app,discover}/**/*.astro",
      // These three Astro sources and two styles are exact registry syncs.
      "packages/bundu-ui/src/ui/MapSheet.astro",
      "packages/bundu-ui/src/ui/MapZoomControls.astro",
      "packages/bundu-ui/src/ui/TimelineScrubber.astro",
      "packages/bundu-ui/styles/pattern/mzizi-map.css",
      "packages/bundu-ui/styles/pattern/mzizi-status.css",
      // Everything @bundu/identity syncs from the registry (`pnpm registry:sync`).
      "packages/bundu-identity/src/registry/**",
      "packages/bundu-identity/styles/**",
      // The React parts, and their stylesheet: synced the same way.
      "packages/bundu-ui/src/react/**",
      "packages/bundu-ui/styles/pattern/mzizi-reading-page.css",
      "packages/bundu-ui/styles/react.css",
      "packages/bundu-ui/styles/density.css",
      "packages/bundu-ui/test/contract-runner.ts",
      "packages/bundu-ui/src/markdown-parse.ts",
      "packages/bundu-ui/src/qr-matrix.ts",
      "packages/bundu-ui/src/money.ts",
      "packages/bundu-ui/src/payment-parts.ts",
      "packages/bundu-ui/src/mzizi-trust-tier-data.ts",
      "packages/bundu-ui/src/lib/utils.ts",
      "packages/bundu-ui/src/device-code-format.ts",
      "packages/bundu-ui/src/qr-code.ts",
      "packages/bundu-ui/src/icons.ts",
      "packages/bundu-ui/src/project-icons.ts",
      "packages/bundu-ui/src/app/identity.ts",
      "packages/bundu-ui/styles/pattern/floor.css",
      "packages/bundu-ui/styles/pattern/mzizi-payment.css",
      "packages/bundu-ui/styles/pattern/mzizi-profile.css",
      "packages/bundu-ui/styles/pattern/mzizi-workspace.css",
      "packages/bundu-ui/styles/pattern/mzizi-page.css",
      "packages/bundu-ui/styles/pattern/mzizi-sidebar.css",
      "packages/bundu-ui/styles/pattern/mzizi-chat.css",
      "packages/bundu-ui/styles/pattern/mzizi-shell.css",
      "packages/bundu-ui/styles/pattern/mzizi-theme.css",
    ],
    overrides: [
      {
        files: ["*.md", "*.mdx"],
        options: { embeddedLanguageFormatting: "off" },
      },
    ],
  },
  // Tests run per package (`pnpm test` runs each package's `test` script),
  // because @bundu/ui's vitest.config.ts compiles .astro files and a root
  // run would not. Excluded here so a bare `vp test` at the root neither
  // runs them with the wrong config nor runs them twice.
  test: {
    exclude: [
      "**/node_modules/**",
      "packages/bundu-ui/**",
      "packages/bundu-server/**",
      "packages/bundu-identity/**",
    ],
  },
  lint: {
    // typeCheck is OFF here, deliberately and visibly (the org CI job warns
    // about it on every PR). Turned on, it reports 112 errors that are about
    // the workspace, not the code: @bundu/ui ships React .tsx source whose
    // peers (react, @types/react, class-variance-authority, ...) are not
    // installed in this repo. Turn it on once @bundu/ui declares its peers as
    // devDependencies.
    options: { typeAware: true, typeCheck: false },
  },
});

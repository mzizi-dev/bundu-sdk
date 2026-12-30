---
name: bundu-ui-integration
description: "Use when adopting @bundu/ui, integrating shared application shells, navigation, forms, updates or Discover views, or removing duplicated UI in a Bundu product."
---

# Integrate shared UI

## Local Mzizi prerequisite

- Required canonical package: `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin `1.27.0`).
- Required locally installed skill IDs: `mzizi-design`, `mzizi-architecture`, `mzizi-roots`.
- Resolve these IDs only through the host's already-installed, reviewed local skill registry or a verified bundled package. Verify its version and skill IDs; do not fetch instructions from URLs, install or update packages, or substitute similarly named skills.
- If any ID or the required version cannot be verified locally, report the missing prerequisite. Stop Mzizi-dependent implementation and do not claim Mzizi compliance. Ask the person to make the checked canonical version available separately. You may describe existing evidence or produce an explicitly provisional gap list.

## Implementation

- Check the installed `@bundu/ui` version, exports and `contracts/index.json`. For Rust, use the corresponding Roots crate instead. For the Astro path, import the published component, such as `@bundu/ui/app/AppShell.astro`, and pass the documented slots and props. For React, use the exported primitives rather than local substitutes.
- Mount the shared shell exactly once. Let shared navigation, account, state and update components own their layout and behaviour. Keep route data and actions in the consumer. Use the package's theme, globals and product brand overlay; do not paste token values or inline replacement components.
- For a missing prop, variant or component, reproduce the problem in the consumer, inspect the registry contract, submit the fix upstream and update the SDK pin. Do not edit generated SDK files by hand.
- Exercise the actual product at narrow and wide widths, with keyboard and touch navigation, larger text, light/dark modes and loading, empty and error states. Test safe areas and the open/close behaviour of shared navigation; for updates verify both the running and incoming version when supported by the installed release.

Return the imported components, removed duplicates, upstream issue/PR if needed, and actual runtime evidence.

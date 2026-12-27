---
name: bundu-app-integration
description: "Use when creating or migrating a Bundu ecosystem application, deciding its device runtime, wiring shared SDK packages, or replacing product-local implementations."
---

# Integrate a Bundu application

1. Read the product's AGENTS.md, manifest, architecture decisions and current shared-package versions. Load Mzizi's `mzizi-architecture` and `mzizi-roots` skills from [the Mzizi plugin](https://github.com/mzizi-dev/mzizi-plugin). They define the architecture; this skill does not.
2. Inventory features and their existing Rust crates, contracts and registry components. Prefer Rust/Mzizi Roots for domain logic, services and UI on **every** device type. Use Astro for web UI when Rust cannot meet a documented requirement, or React Native/native platform frameworks when the device feature requires them. Keep platform bridges narrow; never duplicate domain rules in them.
3. For JavaScript adapters, prefer Deno where supported by the deployment target. Use the existing Vite+ (VoidZero) checks, tests and builds. Preserve npm/pnpm packaging where the distribution contract requires it; do not rewrite a working toolchain solely for stylistic consistency.
4. Map UI to `@bundu/ui`, server helpers to `@bundu/server`, and profile/settings to `@bundu/identity` only when the runtime needs the npm equivalent. Read the pinned package README and exports before importing. Do not install React into a Rust app for profile pages.
5. Keep product routes, permissions, secrets, data and provider adapters in the product. Where an implementation is reusable, first check the Mzizi registry; contribute the contract and implementation there, refresh the SDK from the registry pin, and consume the released version.
6. Verify real desktop/mobile behaviour, offline recovery where applicable, error states and the product's test/build gates. Record which paths are Rust, which are adapters and why; report unverified device and deployment behaviour as such.

Deliver a small integration diff, test evidence and the upstream dependency or release reference. Do not mark a migration complete on the basis of a mockup.

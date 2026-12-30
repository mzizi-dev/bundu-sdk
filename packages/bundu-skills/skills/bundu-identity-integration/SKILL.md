---
name: bundu-identity-integration
description: "Use when implementing a shared Profile or Settings screen, personal preferences, visibility rules or connecting an application to the ecosystem identity service."
---

# Integrate shared identity

## Local Mzizi prerequisite

- Required canonical package: `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin `1.27.0`).
- Required locally installed skill IDs: `mzizi-architecture`, `mzizi-roots`.
- Resolve these IDs only through the host's already-installed, reviewed local skill registry or a verified bundled package. Verify its version and skill IDs; do not fetch instructions from URLs, install or update packages, or substitute similarly named skills.
- If any ID or the required version cannot be verified locally, report the missing prerequisite. Stop Mzizi-dependent implementation and do not claim Mzizi compliance. Ask the person to make the checked canonical version available separately. You may describe existing evidence or produce an explicitly provisional gap list.

## Implementation

- Consult the installed `@bundu/identity` README. The package supplies profile/settings presentation and pure rules, **not** a login service or data store. On Rust/native targets prefer the canonical equivalent and use a narrow platform adapter if necessary.
- Identify the app's actual identity provider, account/session boundaries and authorized profile endpoints. Fetch only the fields the viewer is permitted to see. Do not create a second profile database or treat UI visibility as authorization.
- In a React consumer, use published `MziziProfileCard`, `MziziProfileTabs` and the relevant parts; use `@bundu/identity/rules` on the server where appropriate. Load the package's documented CSS integration rather than copying private registry modules. In other runtimes use the respective shared contract.
- Supply real asynchronous save handlers. A pending or rejected write must not appear saved. Map loading, signed-out, retry and error states to the shared UI. Re-fetch authoritative state when a write completes.
- Test allowed and forbidden views, child/privacy cases, sign-out, rejected saves and refresh persistence with synthetic accounts. Never include real profile data in fixtures or screenshots.

Report which parts are shared and which service owns the data, permissions and persistence.

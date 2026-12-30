# @bundu/skills

Practical implementation playbooks for Bundu applications. The five skill folders
under `skills/` are the only Bundu skill source: the npm tarball, Codex plugin
and Claude Code plugin all use these same files.

| Skill                                                                        | Use                                                      |
| ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| [bundu-app-integration](./skills/bundu-app-integration/SKILL.md)             | Runtime selection, package adoption and upstream changes |
| [bundu-ui-integration](./skills/bundu-ui-integration/SKILL.md)               | Shared shells, components and real product UI            |
| [bundu-server-integration](./skills/bundu-server-integration/SKILL.md)       | Server helpers and authorization boundaries              |
| [bundu-identity-integration](./skills/bundu-identity-integration/SKILL.md)   | Profile, settings and identity-service integration       |
| [bundu-messaging-integration](./skills/bundu-messaging-integration/SKILL.md) | Human and AI conversation integration                    |

Install the package with `pnpm add -D @bundu/skills` if your tooling consumes
skill files from an npm package. It has no executable, lifecycle scripts or
runtime dependencies. Read `skills/<name>/SKILL.md` inside the installed package.

For Claude Code, add the repository marketplace:

```sh
claude plugin marketplace add mzizi-dev/bundu-sdk
claude plugin install bundu-skills@bundu-sdk
```

For Codex, open the repository as a trusted workspace and install
`bundu-skills` from its Bundu SDK marketplace in the plugin directory.
The repository catalog is `.agents/plugins/marketplace.json`.

These skills complement, not replace, the canonical Mzizi skills. Their checked
local prerequisite is `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin
`1.27.0`). Each Bundu skill names its required canonical skill IDs. The host must
resolve those IDs from an already-installed, reviewed local skill registry or
verified bundled package; the Bundu pack does not copy them or fetch them by URL.
A missing or unverified version or ID blocks Mzizi-dependent implementation,
rather than silently using another version. Installing or updating Mzizi is a
separate, explicit user action. No runtime dependency or installer is added.

Rust first on every device; Astro, React Native and native bridges only where
justified. These instructions do not introduce a new runtime or architecture.

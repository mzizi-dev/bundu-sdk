/**
 * The Profile set: A person's own Profile and Settings pages: the card with the band of hexagons, the tabs, and the rows and groups inside them.
 * Built by `pnpm registry:sync` from the registry's lib/sets.json.
 */
export * from "../mzizi-profile-page-layout.js";
export * from "../mzizi-profile-card.js";
export * from "../mzizi-profile-tabs.js";
export * from "../mzizi-profile-parts.js";
export * from "../mzizi-profile-words.js";
export * from "../mzizi-settings-group.js";
export * from "../mzizi-settings-row.js";
export * from "../settings-layout.js";
// Two parts use these names. Here each is the first one's.
export type { ProfileSignIn } from "../mzizi-profile-card.js";
export { SettingsRow } from "../mzizi-settings-row.js";

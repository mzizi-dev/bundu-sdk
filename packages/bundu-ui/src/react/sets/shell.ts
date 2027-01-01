/**
 * The Shell set: The frame round an app: the Bundu header, the sidebar, the phone menu, the footer, the account panel, and what shows when the app is offline, has an update or fails.
 * Built by `pnpm registry:sync` from the registry's lib/sets.json.
 */
export * from "../mzizi-header.js";
export * from "../app-shell.js";
export * from "../app-side-nav.js";
export * from "../mzizi-sidebar.js";
export * from "../mzizi-bottom-nav.js";
export * from "../mzizi-footer.js";
export * from "../app-account-panel.js";
export * from "../app-tab-nav.js";
export * from "../app-switcher.js";
export * from "../theme-toggle.js";
export * from "../app-notice.js";
export * from "../mzizi-update-prompt.js";
export * from "../mzizi-connection-notice.js";
export * from "../mzizi-error-page.js";
// Two parts use these names. Here each is the first one's.
export type { NavItem } from "../mzizi-header.js";
export type { FooterLink } from "../app-shell.js";
export { BUNDU_APPS } from "../mzizi-footer.js";
export { bunduAppsFor } from "../mzizi-footer.js";
export type { BunduApp } from "../mzizi-footer.js";

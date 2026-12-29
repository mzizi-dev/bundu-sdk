// Package entry points compose exports; reusable server implementations must
// come from Mzizi. The four legacy exceptions are tracked upstream in
// mzizi-dev/mzizi-registry#960 and must disappear as their sources land there.
const SERVER_LEGACY = new Set([
  "src/csp.ts",
  "src/domains.ts",
  "src/sanity-blog.ts",
  "src/sentry.ts",
]);

/** Runtime server source needs a registry origin unless it is package glue. */
export function requiresRegistrySource(pkg, path) {
  if (pkg === "bundu-server") {
    return (
      /\.(?:[cm]?[jt]sx?)$/.test(path) &&
      !/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(path) &&
      path !== "src/index.ts" &&
      !SERVER_LEGACY.has(path)
    );
  }
  // Identity's registry directory is generated; its outer entry points adapt
  // the package's exports. Existing Astro coverage is retained for all packages.
  if (pkg === "bundu-identity" && path.startsWith("src/registry/")) {
    return /\.(?:[cm]?[jt]sx?)$/.test(path);
  }
  return path.endsWith(".astro");
}

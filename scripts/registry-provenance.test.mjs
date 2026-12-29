import { describe, expect, test } from "vite-plus/test";
import { requiresRegistrySource as required } from "./registry-provenance.mjs";

describe("registry source provenance", () => {
  test("requires upstream sources for server implementation files", () => {
    for (const path of [
      "src/m2m.ts",
      "src/problem.ts",
      "src/cache.ts",
      "src/deep/retry.mts",
      "src/transport.js",
    ]) {
      expect(required("bundu-server", path)).toBe(true);
    }
  });

  test("allows only named legacy server modules and package glue/tests", () => {
    for (const path of [
      "src/index.ts",
      "src/csp.ts",
      "src/domains.ts",
      "src/sanity-blog.ts",
      "src/sentry.ts",
      "src/cache.test.ts",
    ]) {
      expect(required("bundu-server", path)).toBe(false);
    }
    expect(required("bundu-server", "src/new/csp.ts")).toBe(true);
  });

  test("protects identity's generated sources and web Astro components", () => {
    const identity = "bundu-identity";
    expect(required(identity, "src/registry/custom.tsx")).toBe(true);
    expect(required(identity, "src/rules.ts")).toBe(false);
    expect(required("bundu-ui", "src/app/Chat.astro")).toBe(true);
  });
});

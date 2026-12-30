---
name: bundu-server-integration
description: "Use when a Bundu app needs shared server middleware, cookies, session sealing, redirects, machine authentication, table queries or API error handling."
---

# Integrate shared server helpers

## Local Mzizi prerequisite

- Required canonical package: `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin `1.27.0`).
- Required locally installed skill IDs: `mzizi-backend`, `mzizi-roots`.
- Resolve these IDs only through the host's already-installed, reviewed local skill registry or a verified bundled package. Verify its version and skill IDs; do not fetch instructions from URLs, install or update packages, or substitute similarly named skills.
- If any ID or the required version cannot be verified locally, report the missing prerequisite. Stop Mzizi-dependent implementation and do not claim Mzizi compliance. Ask the person to make the checked canonical version available separately. You may describe existing evidence or produce an explicitly provisional gap list.

## Implementation

- Prefer the matching Rust server crate when available; in JavaScript use the framework-independent `@bundu/server` Web API helpers. Prefer Deno when the target supports it.
- Read the installed package's README and exports. Use its purpose-bound sealer, cookie helpers, safe redirects, origin checks, security headers, RFC 9457 errors and M2M verifier where required. Keep session/provider integration, secret storage, tenant and resource authorization in the app; the shared helpers do not grant permissions.
- Fail closed for missing or invalid authentication and distinguish it from a forbidden resource. Do not trust a client-supplied tenant or user identifier. Keep logs and problem details free of credentials and personal data.
- Test expired, malformed and wrong-purpose sessions; untrusted return URLs; missing, wrong-audience or wrong-tenant machine credentials; and response headers. Where data crosses Rust and JavaScript, use a shared fixture for wire compatibility rather than inventing a second protocol.
- Run the real target runtime's tests and record any environment-specific behaviour. If a common helper is missing, contribute to the canonical registry and propagate a versioned SDK release.

Use existing documented helpers; never create an independent authentication or cryptography implementation merely to fill a UI gap.

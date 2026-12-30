---
name: bundu-messaging-integration
description: "Use when connecting Mukoko Circles, Campfire, Bundu Family or Shamwari to shared messaging contracts, conversation UI, delivery states or AI execution."
---

# Integrate ecosystem messaging

## Local Mzizi prerequisite

- Required canonical package: `@nyuchi/mzizi-skills` version `0.39.0` (Mzizi plugin `1.27.0`).
- Required locally installed skill IDs: `mzizi-architecture`, `mzizi-roots`.
- Resolve these IDs only through the host's already-installed, reviewed local skill registry or a verified bundled package. Verify its version and skill IDs; do not fetch instructions from URLs, install or update packages, or substitute similarly named skills.
- If any ID or the required version cannot be verified locally, report the missing prerequisite. Stop Mzizi-dependent implementation and do not claim Mzizi compliance. Ask the person to make the checked canonical version available separately. You may describe existing evidence or produce an explicitly provisional gap list.

## Implementation

Circles is channel-oriented human collaboration; Campfire is direct human messaging; Shamwari combines conversation and collaborative work with AI. Do not conflate a human message receipt with model execution.

1. Inspect the real product and shared contract repositories, including their open issues and released versions. Apply the locally resolved Mzizi architecture and Roots skills. Reuse a released Rust contract first; where none exists, propose one upstream before adding product-local abstractions.
2. Map conversation membership, participant kind, permission scope, message ID and delivery/acknowledgement, read boundaries, attachment ownership and offline retry. Keep a stable client ID for retry deduplication; do not claim delivery or reading without backend evidence.
3. Separate AI execution state from human delivery: accepted, processing, completed, failed and cancelled are backend-confirmed states. Connect UI state to the actual API; don't invent an event endpoint or show fake progress. Keep cancellation, artifacts, permissions and model routing in the execution service.
4. Test reconnect, duplicate sends, stale read boundaries, failed uploads, cancellation races and unauthorized conversation access against real services or contract-level integration fixtures. Keep private message data out of telemetry and use synthetic test messages.
5. Promote genuinely common UI and contracts upstream and consume their released versions. Record which behaviour is supported in each product and which remains unimplemented.

Deliver contract mapping, actual integration tests and an explicit list of unsupported states rather than pretending the products already share a complete messaging backend.

# Bundu Artifacts — Rust core

A host-independent artifact lifecycle crate for Bundu products. It preserves
complete text revisions and handles ordered streaming, cancellation, failure,
optimistic edits, and explicit action availability. There is no network,
storage, execution, inference, or authorization in this crate.

```rust
use bundu_artifacts::{Artifact, Kind, Metadata, Origin, Scope};

fn main() -> Result<(), bundu_artifacts::Error> {
    let mut artifact = Artifact::new(
    Metadata {
        id: "artifact-1".into(),
        title: "Project plan".into(),
        kind: Kind::Document,
        scope: Scope::Personal,
        origin: Origin::default(),
    },
    64 * 1024,
)?;
let attempt = artifact.begin(0)?;
artifact.append(&attempt, 0, "# Project plan\n")?;
artifact.append(&attempt, 1, "Work in progress")?;
let revision = artifact.finish(&attempt)?;
assert_eq!(revision, 1);
    Ok(())
}
```

The host assigns unique stable artifact IDs, binds them to authenticated
account/entity and project boundaries, supplies the per-revision byte limit,
and persists completed content. Streaming tokens are process-local; the host
must serialize concurrent updates and fence producers across process restarts.
Capabilities are presentation hints and default to unavailable. Hosts must
authorize every fetch, export, share and execution again at the actual action.

In Shamwari, the host resolves the active default or project sandbox. Factory
is one session type, not the execution security boundary. Task Durable Objects
coordinate task state; artifacts remain linked to the originating chat, project
and task by stable IDs. This crate never initiates execution.

## Distribution roadmap

- Rust core: `bundu-artifacts` on crates.io.
- Mzizi Roots presentation and canonical component contract in
  [mzizi-registry#963](https://github.com/mzizi-dev/mzizi-registry/issues/963).
- Web package `@bundu/artifacts`: Rust/Wasm bridge, Astro-first and React
  adapters that compose the shared Mzizi UI components.
- Native: Rust bridge, Swift/iOS and Kotlin/Android UI.
- Shamwari adoption: [shamwari#612](https://github.com/shamwari-ai/shamwari/issues/612).

This initial core is in-memory and text-only. Durable serialization, binary
references, native bindings, web adapters, citations per revision and
sandbox execution are subsequent work tracked in
[bundu-sdk#228](https://github.com/mzizi-dev/bundu-sdk/issues/228).

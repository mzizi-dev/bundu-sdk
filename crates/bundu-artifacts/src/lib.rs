//! Artifact lifecycle and action availability. No storage, I/O, execution or
//! authorization occurs here. The host must enforce scope and permissions
//! independently, including at export and sandbox execution time.

/// Textual artifact formats. Binary assets will use a separate content contract.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Kind {
    Document,
    Code,
    Data,
    WebSource,
}

/// Audience boundary, not a grant of access. Project and task IDs are provenance.
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Scope {
    Personal,
    Entity(String),
}

/// Stable links to the originating work. Missing links remain absent.
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub struct Origin {
    pub chat_id: Option<String>,
    pub project_id: Option<String>,
    pub task_id: Option<String>,
}

/// Metadata is independent of version content and of the host's current screen.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Metadata {
    pub id: String,
    pub title: String,
    pub kind: Kind,
    pub scope: Scope,
    pub origin: Origin,
}

/// The latest update attempt; previously finished versions remain immutable.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Status {
    #[default]
    Empty,
    Writing,
    Ready,
    Failed,
    Cancelled,
}

/// Explicit failures. A rejected operation leaves the artifact unchanged.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Error {
    InvalidMetadata,
    InvalidLimit,
    AlreadyWriting,
    RevisionConflict,
    StaleDraft,
    OutOfOrderChunk,
    LimitExceeded,
    EmptyContent,
    CounterOverflow,
}

/// An immutable, complete revision. Only the artifact can create one.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Version {
    revision: u64,
    text: String,
}

impl Version {
    pub fn revision(&self) -> u64 {
        self.revision
    }

    pub fn text(&self) -> &str {
        &self.text
    }
}

/// Correlates chunks with one attempt on one artifact, even after cancellation.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DraftToken {
    artifact_id: String,
    generation: u64,
}

#[derive(Debug)]
struct Draft {
    token: DraftToken,
    next_chunk: u64,
    text: String,
}

/// Explicitly supplied host capabilities. All default to unavailable.
/// This is presentation policy, not authorization.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub struct Capabilities {
    pub copy: bool,
    pub download: bool,
    pub edit: bool,
    pub share: bool,
    pub sandbox_run: bool,
    pub sandbox_preview: bool,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Action {
    Copy,
    Download,
    Edit,
    Share,
    Run,
    Preview,
}

/// A bounded in-memory state machine. The host owns persistence and transport.
#[derive(Debug)]
pub struct Artifact {
    metadata: Metadata,
    versions: Vec<Version>,
    draft: Option<Draft>,
    status: Status,
    generation: u64,
    max_bytes: usize,
}

impl Artifact {
    pub fn new(metadata: Metadata, max_bytes: usize) -> Result<Self, Error> {
        if metadata.id.trim().is_empty()
            || metadata.title.trim().is_empty()
            || matches!(&metadata.scope, Scope::Entity(id) if id.trim().is_empty())
        {
            return Err(Error::InvalidMetadata);
        }
        if max_bytes == 0 {
            return Err(Error::InvalidLimit);
        }
        Ok(Self {
            metadata,
            versions: Vec::new(),
            draft: None,
            status: Status::Empty,
            generation: 0,
            max_bytes,
        })
    }

    pub fn metadata(&self) -> &Metadata {
        &self.metadata
    }

    pub fn status(&self) -> Status {
        self.status
    }

    pub fn latest_revision(&self) -> u64 {
        self.versions.last().map_or(0, Version::revision)
    }

    pub fn versions(&self) -> &[Version] {
        &self.versions
    }

    pub fn version(&self, revision: u64) -> Option<&Version> {
        self.versions.iter().find(|v| v.revision == revision)
    }

    /// Current incomplete content for a safe text/source renderer only.
    pub fn draft_text(&self) -> Option<&str> {
        self.draft.as_ref().map(|draft| draft.text.as_str())
    }

    /// Start a new attempt. The expected complete revision is an optimistic
    /// concurrency check; 0 means there is no completed version yet.
    pub fn begin(&mut self, expected_revision: u64) -> Result<DraftToken, Error> {
        if self.draft.is_some() {
            return Err(Error::AlreadyWriting);
        }
        if self.latest_revision() != expected_revision {
            return Err(Error::RevisionConflict);
        }
        let generation = self
            .generation
            .checked_add(1)
            .ok_or(Error::CounterOverflow)?;
        let token = DraftToken {
            artifact_id: self.metadata.id.clone(),
            generation,
        };
        self.generation = generation;
        self.draft = Some(Draft {
            token: token.clone(),
            next_chunk: 0,
            text: String::new(),
        });
        self.status = Status::Writing;
        Ok(token)
    }

    fn draft_mut(&mut self, token: &DraftToken) -> Result<&mut Draft, Error> {
        self.draft
            .as_mut()
            .filter(|draft| draft.token == *token)
            .ok_or(Error::StaleDraft)
    }

    /// Accept exactly one consecutive chunk. Retries must not duplicate text.
    /// The byte limit is supplied by the host and applies to each revision.
    pub fn append(
        &mut self,
        token: &DraftToken,
        ordinal: u64,
        chunk: &str,
    ) -> Result<(), Error> {
        let max_bytes = self.max_bytes;
        let draft = self.draft_mut(token)?;
        if ordinal != draft.next_chunk {
            return Err(Error::OutOfOrderChunk);
        }
        if chunk.len() > max_bytes.saturating_sub(draft.text.len()) {
            return Err(Error::LimitExceeded);
        }
        let next = ordinal.checked_add(1).ok_or(Error::CounterOverflow)?;
        draft.text.push_str(chunk);
        draft.next_chunk = next;
        Ok(())
    }

    /// Commit a finished revision. Preserve the exact UTF-8 source.
    pub fn finish(&mut self, token: &DraftToken) -> Result<u64, Error> {
        if self.draft_mut(token)?.text.is_empty() {
            return Err(Error::EmptyContent);
        }
        let revision = self
            .latest_revision()
            .checked_add(1)
            .ok_or(Error::CounterOverflow)?;
        let draft = self.draft.take().ok_or(Error::StaleDraft)?;
        self.versions.push(Version {
            revision,
            text: draft.text,
        });
        self.status = Status::Ready;
        Ok(revision)
    }

    /// Discard only the incomplete attempt, never a previous revision.
    pub fn fail(&mut self, token: &DraftToken) -> Result<(), Error> {
        self.draft_mut(token)?;
        self.draft = None;
        self.status = Status::Failed;
        Ok(())
    }

    pub fn cancel(&mut self, token: &DraftToken) -> Result<(), Error> {
        self.draft_mut(token)?;
        self.draft = None;
        self.status = Status::Cancelled;
        Ok(())
    }

    /// Availability for a selected complete revision. A host must recheck
    /// access and sandbox admission at the actual point of action.
    pub fn available(&self, revision: u64, action: Action, caps: Capabilities) -> bool {
        if self.version(revision).is_none() {
            return false;
        }
        match action {
            Action::Copy => caps.copy,
            Action::Download => caps.download,
            Action::Edit => {
                caps.edit && self.draft.is_none() && revision == self.latest_revision()
            }
            Action::Share => caps.share,
            Action::Run => caps.sandbox_run && self.metadata.kind == Kind::Code,
            Action::Preview => caps.sandbox_preview && self.metadata.kind == Kind::WebSource,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn artifact(id: &str, kind: Kind, limit: usize) -> Artifact {
        Artifact::new(
            Metadata {
                id: id.into(),
                title: "Artifact".into(),
                kind,
                scope: Scope::Personal,
                origin: Origin::default(),
            },
            limit,
        )
        .unwrap()
    }

    fn complete(a: &mut Artifact, text: &str) -> u64 {
        let token = a.begin(a.latest_revision()).unwrap();
        a.append(&token, 0, text).unwrap();
        a.finish(&token).unwrap()
    }

    #[test]
    fn ordered_chunks_preserve_source_and_reject_replays() {
        let mut a = artifact("a", Kind::Document, 100);
        let token = a.begin(0).unwrap();
        assert_eq!(a.status(), Status::Writing);
        a.append(&token, 0, "## Heading\n").unwrap();
        assert_eq!(a.append(&token, 0, "duplicate"), Err(Error::OutOfOrderChunk));
        assert_eq!(a.append(&token, 2, "skipped"), Err(Error::OutOfOrderChunk));
        a.append(&token, 1, "Shona: mhoro").unwrap();
        assert_eq!(a.finish(&token), Ok(1));
        assert_eq!(a.version(1).unwrap().text(), "## Heading\nShona: mhoro");
        assert_eq!(a.status(), Status::Ready);
        assert_eq!(a.append(&token, 2, "late"), Err(Error::StaleDraft));
    }

    #[test]
    fn new_version_keeps_previous_and_rejects_stale_editor() {
        let mut a = artifact("a", Kind::Code, 100);
        assert_eq!(complete(&mut a, "first"), 1);
        assert_eq!(complete(&mut a, "second"), 2);
        assert_eq!(a.version(1).unwrap().text(), "first");
        assert_eq!(a.version(2).unwrap().text(), "second");
        assert_eq!(a.begin(1), Err(Error::RevisionConflict));
    }

    #[test]
    fn cancelled_or_failed_attempt_never_becomes_a_version() {
        let mut a = artifact("a", Kind::Document, 100);
        complete(&mut a, "kept");
        let stale = a.begin(1).unwrap();
        a.append(&stale, 0, "incomplete").unwrap();
        a.cancel(&stale).unwrap();
        assert_eq!(a.status(), Status::Cancelled);
        let next = a.begin(1).unwrap();
        assert_eq!(a.append(&stale, 0, "late"), Err(Error::StaleDraft));
        a.fail(&next).unwrap();
        assert_eq!(a.status(), Status::Failed);
        assert_eq!(a.latest_revision(), 1);
        assert_eq!(a.draft_text(), None);
        assert_eq!(a.version(1).unwrap().text(), "kept");
    }

    #[test]
    fn invalid_chunks_do_not_change_state() {
        let mut a = artifact("a", Kind::Document, 4);
        let token = a.begin(0).unwrap();
        assert_eq!(a.finish(&token), Err(Error::EmptyContent));
        assert_eq!(a.begin(0), Err(Error::AlreadyWriting));
        assert_eq!(a.append(&token, 0, "ééé"), Err(Error::LimitExceeded));
        assert_eq!(a.draft_text(), Some(""));
        a.append(&token, 0, "éé").unwrap();
        assert_eq!(a.finish(&token), Ok(1));
    }

    #[test]
    fn another_artifacts_token_is_rejected() {
        let mut a = artifact("a", Kind::Data, 100);
        let mut b = artifact("b", Kind::Data, 100);
        let a_token = a.begin(0).unwrap();
        b.begin(0).unwrap();
        assert_eq!(b.append(&a_token, 0, "other"), Err(Error::StaleDraft));
    }

    #[test]
    fn actions_are_deny_by_default_and_never_target_a_draft() {
        let mut a = artifact("a", Kind::Code, 100);
        let caps = Capabilities {
            copy: true,
            download: true,
            edit: true,
            share: true,
            sandbox_run: true,
            sandbox_preview: true,
        };
        let token = a.begin(0).unwrap();
        a.append(&token, 0, "code").unwrap();
        assert!(!a.available(1, Action::Copy, caps));
        assert!(!a.available(1, Action::Run, caps));
        a.finish(&token).unwrap();
        assert!(!a.available(1, Action::Share, Capabilities::default()));
        assert!(a.available(1, Action::Copy, caps));
        assert!(a.available(1, Action::Run, caps));
        assert!(!a.available(1, Action::Preview, caps));
        let next = a.begin(1).unwrap();
        assert!(!a.available(1, Action::Edit, caps));
        assert!(a.available(1, Action::Download, caps));
        a.append(&next, 0, "updated").unwrap();
        a.finish(&next).unwrap();
        assert!(!a.available(1, Action::Edit, caps));
        assert!(a.available(2, Action::Edit, caps));
    }

    #[test]
    fn web_preview_requires_a_host_sandbox_capability() {
        let mut a = artifact("a", Kind::WebSource, 100);
        complete(&mut a, "<p>source only</p>");
        assert!(!a.available(1, Action::Preview, Capabilities::default()));
        assert!(a.available(
            1,
            Action::Preview,
            Capabilities {
                sandbox_preview: true,
                ..Capabilities::default()
            }
        ));
    }
}

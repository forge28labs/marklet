use std::path::Path;
use std::sync::Mutex;
use std::time::Duration;

use notify_debouncer_full::notify::event::{ModifyKind, RenameMode};
use notify_debouncer_full::{
    notify, notify::RecommendedWatcher, DebouncedEvent, Debouncer, RecommendedCache,
};
use serde::Serialize;
use tauri::{AppHandle, Emitter, State};

const EVENT_EXTERNAL_CHANGES: &str = "documents://external-changes";

/// Writes and metadata-only touches within this window collapse into one event.
const DEBOUNCE: Duration = Duration::from_millis(250);

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExternalChanges {
    pub paths: Vec<String>,
}

struct WatcherHandle {
    debouncer: Option<Debouncer<RecommendedWatcher, RecommendedCache>>,
    paths: Vec<String>,
}

impl Default for WatcherHandle {
    fn default() -> Self {
        Self {
            debouncer: None,
            paths: Vec::new(),
        }
    }
}

/// Shared watcher state.
///
/// Marklet watches the parent directories of open documents. Watching the
/// directory rather than the file keeps detection working when applications
/// save through a temporary file and an atomic rename, which replaces the
/// watched file and would otherwise silence a per-file watcher.
#[derive(Default)]
pub struct WatcherState {
    handle: Mutex<WatcherHandle>,
}

fn is_relevant(kind: &notify::EventKind) -> bool {
    use notify::EventKind::{Create, Modify, Remove};

    match kind {
        Modify(ModifyKind::Data(_))
        | Modify(ModifyKind::Metadata(_))
        | Modify(ModifyKind::Any)
        | Modify(ModifyKind::Other)
        | Modify(ModifyKind::Name(RenameMode::Both))
        | Modify(ModifyKind::Name(RenameMode::To)) => true,
        // Removals matter too: a deleted document must be surfaced, but a
        // rename-to already reports the new file, so plain removes are enough.
        Create(_) => true,
        Remove(_) => true,
        _ => false,
    }
}

fn relevant_paths(events: Vec<DebouncedEvent>) -> Vec<String> {
    let mut paths: Vec<String> = events
        .into_iter()
        .filter(|event| is_relevant(&event.event.kind))
        .flat_map(|event| {
            event
                .event
                .paths
                .clone()
                .into_iter()
                .map(|path| path.to_string_lossy().into_owned())
        })
        .collect();
    paths.sort();
    paths.dedup();
    paths
}

fn start_watcher(
    app: &AppHandle,
    paths: &[String],
) -> Result<Debouncer<RecommendedWatcher, RecommendedCache>, String> {
    let handle = app.clone();
    let mut debouncer = notify_debouncer_full::new_debouncer(
        DEBOUNCE,
        None,
        move |result: Result<Vec<DebouncedEvent>, Vec<notify::Error>>| {
            let Ok(events) = result else {
                return;
            };

            let paths = relevant_paths(events);

            if !paths.is_empty() {
                let _ = handle.emit(EVENT_EXTERNAL_CHANGES, ExternalChanges { paths });
            }
        },
    )
    .map_err(|error| format!("Could not start the file watcher: {error}"))?;

    for directory in parent_directories(paths) {
        debouncer
            .watch(
                Path::new(&directory),
                notify::RecursiveMode::NonRecursive,
            )
            .map_err(|error| format!("Could not watch {directory}: {error}"))?;
    }

    Ok(debouncer)
}

fn parent_directories(paths: &[String]) -> Vec<String> {
    let mut directories: Vec<String> = paths
        .iter()
        .filter_map(|path| {
            Path::new(path)
                .parent()
                .map(|parent| parent.to_string_lossy().into_owned())
                .filter(|parent| !parent.is_empty())
        })
        .collect();
    directories.sort();
    directories.dedup();
    directories
}

/// Replaces the set of watched documents.
///
/// Called by the frontend whenever the set of open file-backed documents
/// changes; the watcher is rebuilt rather than diffed, since watching a
/// handful of directories is cheap.
#[tauri::command]
pub fn watch_documents(
    app: AppHandle,
    state: State<'_, WatcherState>,
    paths: Vec<String>,
) -> Result<(), String> {
    let mut handle = state.handle.lock().map_err(|_| "Watcher lock poisoned")?;

    if handle.paths == paths {
        return Ok(());
    }

    let mut next_paths = paths;
    next_paths.sort();

    if next_paths.is_empty() {
        handle.debouncer = None;
        handle.paths = Vec::new();
        return Ok(());
    }

    let debouncer = start_watcher(&app, &next_paths)?;
    handle.debouncer = Some(debouncer);
    handle.paths = next_paths;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use notify::event::{AccessKind, CreateKind, DataChange, RemoveKind};

    #[test]
    fn parent_directories_are_unique_and_sorted() {
        let directories = parent_directories(&[
            "C:/notes/b.md".into(),
            "C:/notes/a.md".into(),
            "C:/other/c.md".into(),
            "bare.md".into(),
        ]);

        assert_eq!(directories, vec!["C:/notes", "C:/other"]);
    }

    #[test]
    fn writes_renames_creates_and_removals_count_as_changes() {
        assert!(is_relevant(&notify::EventKind::Modify(ModifyKind::Data(
            DataChange::Any
        ))));
        assert!(is_relevant(&notify::EventKind::Modify(ModifyKind::Name(
            RenameMode::To
        ))));
        assert!(is_relevant(&notify::EventKind::Modify(ModifyKind::Name(
            RenameMode::Both
        ))));
        assert!(is_relevant(&notify::EventKind::Create(CreateKind::File)));
        assert!(is_relevant(&notify::EventKind::Remove(RemoveKind::File)));
    }

    #[test]
    fn reads_and_rename_from_events_are_ignored() {
        assert!(!is_relevant(&notify::EventKind::Modify(ModifyKind::Name(
            RenameMode::From
        ))));
        assert!(!is_relevant(&notify::EventKind::Access(AccessKind::Any)));
    }

    #[test]
    fn paths_are_deduplicated() {
        let events = vec![
            DebouncedEvent::new(
                notify::Event::new(notify::EventKind::Modify(ModifyKind::Data(DataChange::Any)))
                    .add_path("C:/notes/a.md".into()),
                std::time::Instant::now(),
            ),
            DebouncedEvent::new(
                notify::Event::new(notify::EventKind::Modify(ModifyKind::Any))
                    .add_path("C:/notes/a.md".into()),
                std::time::Instant::now(),
            ),
        ];

        assert_eq!(relevant_paths(events), vec!["C:/notes/a.md"]);
    }
}

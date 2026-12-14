import { useDocumentsStore } from "../features/documents/store";
import { ConfirmDialog } from "../components/ConfirmDialog";

/**
 * Confirms closing documents that have unsaved changes.
 *
 * A close-all (including a window close) cycles through each dirty document
 * in turn; the store advances the queue as the user resolves each one.
 */
export function ConfirmCloseDialog() {
  const pendingClose = useDocumentsStore((state) => state.pendingClose);
  const documents = useDocumentsStore((state) => state.documents);
  const busy = useDocumentsStore((state) => state.pendingCloseBusy);
  const quitAfterClose = useDocumentsStore((state) => state.exitAfterClose);
  const resolvePendingClose = useDocumentsStore((state) => state.resolvePendingClose);

  if (!pendingClose) {
    return null;
  }

  const current = documents.find((document) => document.id === pendingClose.id);
  const name = current?.name ?? "This document";
  const saving = busy && pendingClose.kind !== "reload";
  const remaining =
    pendingClose.kind === "all" ? documents.filter((document) => document.dirty).length - 1 : 0;

  const message =
    pendingClose.kind === "reload" ? (
      <p>
        &quot;{name}&quot; has unsaved changes. Saving keeps your edits; discarding reloads the
        version on disk.
      </p>
    ) : (
      <>
        <p>
          &quot;{name}&quot; has unsaved changes. Do you want to save them before{" "}
          {quitAfterClose ? "exiting" : "closing"}?
        </p>
        {remaining > 0 ? (
          <p>
            {remaining} more document{remaining === 1 ? "" : "s"} with unsaved changes will be
            checked next.
          </p>
        ) : null}
      </>
    );

  const buttons =
    pendingClose.kind === "reload"
      ? [
          {
            label: "Save and Reload",
            kind: "primary" as const,
            onSelect: () => resolvePendingClose("save"),
          },
          {
            label: "Discard and Reload",
            kind: "danger" as const,
            onSelect: () => resolvePendingClose("discard"),
          },
          {
            label: "Keep Editing",
            kind: "secondary" as const,
            onSelect: () => resolvePendingClose("cancel"),
          },
        ]
      : [
          {
            label: saving ? "Saving…" : "Save and Close",
            kind: "primary" as const,
            onSelect: () => resolvePendingClose("save"),
          },
          {
            label: "Discard Changes",
            kind: "danger" as const,
            onSelect: () => resolvePendingClose("discard"),
          },
          {
            label: "Keep Editing",
            kind: "secondary" as const,
            onSelect: () => resolvePendingClose("cancel"),
          },
        ];

  return (
    <ConfirmDialog
      busy={busy}
      buttons={buttons}
      message={message}
      onCancel={() => resolvePendingClose("cancel")}
      open
      title="Unsaved changes"
    />
  );
}

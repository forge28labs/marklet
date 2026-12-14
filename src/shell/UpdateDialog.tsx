import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { Modal } from "../components/Modal";
import { applyUpdateAndRestart, downloadUpdate } from "../features/updates/bridge";
import { useUpdatesStore } from "../features/updates/store";
import styles from "./UpdateDialog.module.css";

const TITLE_ID = "update-dialog-title";

interface UpdateDialogProps {
  open: boolean;
  /** Begin downloading as soon as an update is found (About → Update now). */
  autoStart: boolean;
  onClose: () => void;
  /** Asked to close the window so the updater can install and relaunch. */
  onRestart: () => void;
}

/**
 * The single place that explains what an update check found and drives the
 * download, install and restart. Opened from Help and the About dialog.
 */
export function UpdateDialog({ open, ...rest }: UpdateDialogProps) {
  // Mounted fresh for every visit, so an earlier download or error never
  // leaks into the next check.
  return open ? <UpdateDialogContent {...rest} /> : null;
}

function UpdateDialogContent({ autoStart, onClose, onRestart }: Omit<UpdateDialogProps, "open">) {
  const status = useUpdatesStore((state) => state.status);
  const check = useUpdatesStore((state) => state.check);
  const checkError = useUpdatesStore((state) => state.error);
  const checkNow = useUpdatesStore((state) => state.checkNow);
  const [installing, setInstalling] = useState(false);
  const [installError, setInstallError] = useState<string | null>(null);
  const startingRef = useRef(false);

  const startUpdate = useCallback(async () => {
    if (startingRef.current) {
      return;
    }

    startingRef.current = true;
    setInstalling(true);
    setInstallError(null);

    try {
      const ready = await downloadUpdate();

      if (!ready) {
        // The feed moved on between the check and the download; show the truth.
        await checkNow();
        startingRef.current = false;
        setInstalling(false);
        return;
      }

      await applyUpdateAndRestart();
      onClose();
      onRestart();
    } catch (error) {
      startingRef.current = false;
      setInstalling(false);
      setInstallError(error instanceof Error ? error.message : String(error));
    }
  }, [checkNow, onClose, onRestart]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await checkNow();

      if (cancelled || !autoStart || result?.available !== true) {
        return;
      }

      await startUpdate();
    })();

    return () => {
      cancelled = true;
    };
  }, [autoStart, checkNow, startUpdate]);

  const close = useCallback(() => {
    if (!installing) {
      onClose();
    }
  }, [installing, onClose]);

  let body: ReactNode;

  if (installError) {
    body = <p className={styles.error}>{installError}</p>;
  } else if (installing) {
    body = (
      <>
        <p>Downloading Marklet {check?.latest ?? "update"}…</p>
        <p className={styles.hint}>This can take a moment on a slow connection.</p>
      </>
    );
  } else if (status === "checking") {
    body = <p>Looking for a newer version…</p>;
  } else if (status === "error") {
    body = <p className={styles.error}>{checkError}</p>;
  } else if (check?.available) {
    body = (
      <>
        <p>
          Marklet {check.latest} is available. You have {check.current}.
        </p>
        {check.notes ? <p className={styles.notes}>{check.notes}</p> : null}
        <p className={styles.hint}>Marklet closes and restarts to finish the update.</p>
      </>
    );
  } else {
    body = <p>You’re running the newest version, Marklet {check?.current ?? ""}.</p>;
  }

  const hasUpdate = status === "ready" && check?.available === true;

  return (
    <Modal labelledBy={TITLE_ID} onClose={close} open width={420}>
      <div className={styles.dialog}>
        <header className={styles.header}>
          <h2 className={styles.title} id={TITLE_ID}>
            Check for Updates
          </h2>
        </header>

        <div aria-busy={installing} aria-live="polite" className={styles.body}>
          {body}
        </div>

        <footer className={styles.footer}>
          {installing ? (
            <button className={styles.primaryButton} disabled type="button">
              Downloading…
            </button>
          ) : installError ? (
            <>
              <button className={styles.textButton} onClick={onClose} type="button">
                Close
              </button>
              <button
                className={styles.primaryButton}
                onClick={() => void startUpdate()}
                type="button"
              >
                Try Again
              </button>
            </>
          ) : hasUpdate ? (
            <>
              <button className={styles.textButton} onClick={onClose} type="button">
                Later
              </button>
              <button
                className={styles.primaryButton}
                onClick={() => void startUpdate()}
                type="button"
              >
                Update to {check?.latest}
              </button>
            </>
          ) : (
            <button
              className={styles.primaryButton}
              disabled={status === "checking"}
              onClick={onClose}
              type="button"
            >
              Close
            </button>
          )}
        </footer>
      </div>
    </Modal>
  );
}

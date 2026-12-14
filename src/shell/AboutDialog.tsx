import { useEffect, useId } from "react";

import { AppMark } from "../components/AppMark";
import { Modal } from "../components/Modal";
import { useUpdatesStore } from "../features/updates/store";
import { isTauri, openExternal } from "../lib/tauri";
import styles from "./AboutDialog.module.css";

/** Where the licence text lives, for the copy the user can open. */
const LICENCE_URL = "https://www.gnu.org/licenses/gpl-3.0.html";

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
  version: string;
  /** Opens the update dialog and starts downloading immediately. */
  onUpdateNow: () => void;
}

export function AboutDialog({ open, onClose, version, onUpdateNow }: AboutDialogProps) {
  const headingId = useId();
  const updateStatus = useUpdatesStore((state) => state.status);
  const check = useUpdatesStore((state) => state.check);
  const checkError = useUpdatesStore((state) => state.error);
  const checkNow = useUpdatesStore((state) => state.checkNow);

  useEffect(() => {
    if (open && isTauri()) {
      void checkNow();
    }
  }, [checkNow, open]);

  const updateAvailable = updateStatus === "ready" && check?.available === true;

  return (
    <Modal labelledBy={headingId} onClose={onClose} open={open} width={380}>
      <div className={styles.dialog}>
        <div className={styles.identity}>
          <AppMark className={styles.mark} size={40} />
          <div className={styles.identityText}>
            <h2 className={styles.heading} id={headingId}>
              Marklet
            </h2>
            <p className={styles.tagline}>A focused Markdown editor for Windows.</p>
          </div>
        </div>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>Version</dt>
            <dd className={styles.detailValue}>{version}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>Runtime</dt>
            <dd className={styles.detailValue}>Tauri 2 · React · TypeScript</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.detailLabel}>Licence</dt>
            <dd className={styles.detailValue}>
              <button
                className={styles.licenceLink}
                onClick={() => openExternal(LICENCE_URL)}
                type="button"
              >
                GPL-3.0-or-later
              </button>
            </dd>
          </div>
        </dl>

        {/*
          The GPL asks the interface to state the copyright, that there is no
          warranty, and how to view the licence; the button above opens it.
        */}
        <div className={styles.licenceNote}>
          <p className={styles.licenceTerms}>
            Free software under the GNU General Public License, version 3 or later. Copyright © the
            Marklet contributors.
          </p>
          <p className={styles.licenceTerms}>
            This program comes with absolutely no warranty, to the extent permitted by law.
          </p>
          <p className={styles.licenceNotices}>
            Third-party notices are in THIRD_PARTY_NOTICES.md in the source distribution.
          </p>
        </div>

        {isTauri() ? (
          <div className={styles.updateRow}>
            {updateStatus === "checking" ? (
              <span className={styles.updateStatus}>Checking for updates…</span>
            ) : updateAvailable ? (
              <>
                <span className={styles.updateStatus}>Marklet {check.latest} is available.</span>
                <button className={styles.updateButton} onClick={onUpdateNow} type="button">
                  Update to v{check.latest} now
                </button>
              </>
            ) : updateStatus === "idle" ? (
              <span className={styles.updateStatus}>Checking for updates…</span>
            ) : updateStatus === "ready" ? (
              <span className={styles.updateStatus}>You’re up to date.</span>
            ) : (
              <span className={styles.updateStatus} title={checkError ?? undefined}>
                Could not check for updates.
              </span>
            )}
          </div>
        ) : null}

        <footer className={styles.footer}>
          <button className={styles.primaryButton} onClick={onClose} type="button">
            Close
          </button>
        </footer>
      </div>
    </Modal>
  );
}

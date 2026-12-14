import { useId, type ReactNode } from "react";

import { Modal } from "./Modal";
import styles from "./ConfirmDialog.module.css";

export type ConfirmDialogButtonKind = "primary" | "secondary" | "danger";

export interface ConfirmDialogButton {
  label: string;
  kind: ConfirmDialogButtonKind;
  onSelect: () => void | Promise<void>;
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  /** Body copy; a string is rendered as-is, nodes allow richer messages. */
  message: ReactNode;
  buttons: ConfirmDialogButton[];
  /** Called when the dialog is dismissed via Escape or clicking outside. */
  onCancel?: () => void;
  /** Disables the buttons and dismissal while an asynchronous action runs. */
  busy?: boolean;
  /** The `id` of the element that labels the dialog; generated when omitted. */
  labelledBy?: string;
  width?: number;
}

const KIND_CLASS: Record<ConfirmDialogButtonKind, string> = {
  primary: styles.primaryButton,
  secondary: styles.secondaryButton,
  danger: styles.dangerButton,
};

/**
 * A reusable confirmation dialog: a title, a message and a row of action
 * buttons. All confirmation-style dialogs in Marklet use this so they share
 * the same layout, typography and button styling.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  buttons,
  onCancel,
  busy = false,
  labelledBy,
  width,
}: ConfirmDialogProps) {
  const generatedId = useId();
  const titleId = labelledBy ?? generatedId;

  return (
    <Modal
      labelledBy={titleId}
      onClose={() => {
        if (!busy) {
          onCancel?.();
        }
      }}
      open={open}
      width={width}
    >
      {open ? (
        <div aria-busy={busy} className={styles.content}>
          <h2 className={styles.title} id={titleId}>
            {title}
          </h2>
          <div className={styles.message}>{message}</div>
          <div className={styles.actions}>
            {buttons.map((button) => (
              <button
                className={KIND_CLASS[button.kind]}
                disabled={busy}
                key={button.label}
                onClick={() => void button.onSelect()}
                type="button"
              >
                {button.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

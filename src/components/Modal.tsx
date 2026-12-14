import { useEffect, useRef, type ReactNode } from "react";

import styles from "./Modal.module.css";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  width?: number;
  children: ReactNode;
}

export function Modal({ open, onClose, labelledBy, width, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      aria-labelledby={labelledBy}
      className={`${styles.dialog} ${width === undefined ? styles.fitContent : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (open) {
          onClose();
        }
      }}
      onMouseDown={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      ref={dialogRef}
      style={width === undefined ? undefined : { width }}
    >
      {children}
    </dialog>
  );
}

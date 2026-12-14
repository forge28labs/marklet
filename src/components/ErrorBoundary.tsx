import { Component, type ErrorInfo, type ReactNode } from "react";

import styles from "./ErrorBoundary.module.css";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * The last line of defence for rendering errors.
 *
 * Without this, an exception anywhere in the tree leaves an empty window with
 * no explanation. The boundary reports what went wrong and offers a fresh
 * start; document contents live in the store and are unaffected.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Marklet encountered a rendering error:", error, info.componentStack);
  }

  render() {
    const { error } = this.state;

    if (!error) {
      return this.props.children;
    }

    return (
      <div className={styles.fallback} role="alert">
        <h1 className={styles.title}>Marklet hit an unexpected error</h1>
        <pre className={styles.message}>{error.message || String(error)}</pre>
        <div className={styles.actions}>
          <button className={styles.button} onClick={() => window.location.reload()} type="button">
            Reload Marklet
          </button>
        </div>
      </div>
    );
  }
}

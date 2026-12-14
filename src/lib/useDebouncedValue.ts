import { useEffect, useState } from "react";

/**
 * Returns the value after it has stopped changing for the given delay.
 *
 * Used to keep typing in the editor responsive while the preview catches up.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs, value]);

  return debounced;
}

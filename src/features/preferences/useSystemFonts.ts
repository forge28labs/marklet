import { useEffect, useState } from "react";

import { listSystemFonts } from "../documents/bridge";

let cachedFamilies: string[] | null = null;

/**
 * The families installed on Windows, loaded once for the font selectors.
 *
 * Returns an empty list until the enumeration completes, so selectors can
 * render immediately with the embedded defaults.
 */
export function useSystemFonts(): string[] {
  const [families, setFamilies] = useState<string[]>(() => cachedFamilies ?? []);

  useEffect(() => {
    if (cachedFamilies) {
      return;
    }

    let cancelled = false;

    void listSystemFonts().then((result) => {
      if (cancelled) {
        return;
      }

      cachedFamilies = result.families;
      setFamilies(result.families);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return families;
}

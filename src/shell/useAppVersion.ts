import { getVersion } from "@tauri-apps/api/app";
import { useEffect, useState } from "react";

import { isTauri } from "../lib/tauri";

export function useAppVersion(): string {
  const [version, setVersion] = useState(__APP_VERSION__);

  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    let active = true;
    void getVersion()
      .then((resolved) => {
        if (active) {
          setVersion(resolved);
        }
      })
      .catch((error: unknown) => {
        console.warn("Marklet: could not read the application version.", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return version;
}

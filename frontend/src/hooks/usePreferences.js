import { useEffect, useState } from "react";

const KEY = "app-preferences";
const DEFAULTS = { autoSave: true, enableNotifications: true, itemsPerPage: 10 };

export function readPreferences() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return DEFAULTS;
  }
}

/** Preferencias guardadas en el navegador. */
export function usePreferences() {
  const [preferences, setPreferences] = useState(readPreferences);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(preferences));
  }, [preferences]);

  const setPreference = (key, value) => setPreferences((prev) => ({ ...prev, [key]: value }));
  return { preferences, setPreference };
}

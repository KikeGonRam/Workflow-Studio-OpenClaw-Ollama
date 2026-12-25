import { useCallback, useLayoutEffect, useState } from "react";
import { THEMES } from "../config/themes.js";

const KEY = "theme";
// Las versiones anteriores guardaban aparte el tema elegido en Configuración.
const OLD_KEY = "custom-theme";
// Estas dos paletas ya están en styles/base.css.
const IN_STYLESHEET = ["dark", "light"];

function initialTheme() {
  const old = localStorage.getItem(OLD_KEY);
  if (THEMES[old] && !IN_STYLESHEET.includes(old)) return old;
  const saved = localStorage.getItem(KEY);
  if (THEMES[saved]) return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Tema de toda la aplicación: lo aplica al arrancar y lo recuerda. */
export function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-theme", false);
    if (theme === "light") root.setAttribute("data-theme", "light");
    for (const [name, value] of Object.entries(THEMES[theme].colors)) {
      if (IN_STYLESHEET.includes(theme)) root.style.removeProperty(name);
      else root.style.setProperty(name, value);
    }
    localStorage.setItem(KEY, theme);
    localStorage.removeItem(OLD_KEY);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((prev) => (prev === "light" ? "dark" : "light")), []);

  return { theme, setTheme, toggleTheme };
}

// Reads the design system tokens from CSS at runtime, so the graph matches
// whichever theme (light or dark) is active. style.css is the source of truth.

export type ThemeName = "light" | "dark";

export interface GraphColors {
  bg: string;
  surface: string;
  ink: string;
  inkMuted: string;
  accent: string;
  border: string;
  borderStrong: string;
}

export function graphColors(): GraphColors {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    bg: v("--bg"),
    surface: v("--surface"),
    ink: v("--ink"),
    inkMuted: v("--ink-muted"),
    accent: v("--accent"),
    border: v("--border"),
    borderStrong: v("--border-strong"),
  };
}

const STORAGE_KEY = "fakeboot-theme";

export function currentTheme(): ThemeName {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
}

/** Apply a saved choice before first paint. Called from main.ts at startup. */
export function restoreTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  } catch {
    // Ignore: fall back to the system setting.
  }
}

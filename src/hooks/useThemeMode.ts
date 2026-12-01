import { useCallback, useEffect, useState } from "react";
import type { ThemeMode, ThemePreference } from "../types/sticker";

const STORAGE_KEY = "sekai-theme";
const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function parseThemePreference(value: string | null): ThemePreference {
  if (value === "light" || value === "dark" || value === "auto") {
    return value;
  }
  return "auto";
}

export function resolveThemeMode(
  preference: ThemePreference,
  systemPrefersDark: boolean
): ThemeMode {
  if (preference === "auto") {
    return systemPrefersDark ? "dark" : "light";
  }
  return preference;
}

export function getNextThemePreference(current: ThemePreference): ThemePreference {
  if (current === "auto") return "light";
  if (current === "light") return "dark";
  return "auto";
}

function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia(COLOR_SCHEME_QUERY).matches;
}

export function useThemeMode() {
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    if (typeof window === "undefined") return "auto";
    try {
      return parseThemePreference(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return "auto";
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    getSystemPrefersDark()
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
    setSystemPrefersDark(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const themeMode: ThemeMode = resolveThemeMode(themePreference, systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", themeMode === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, themePreference);
    } catch {
      // Ignore storage errors in restricted contexts
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", themeMode === "dark" ? "#0d1017" : "#f5f7fc");
    }
  }, [themeMode, themePreference]);

  const toggleThemeMode = useCallback(() => {
    setThemePreference((prev) => getNextThemePreference(prev));
  }, []);

  return { themeMode, themePreference, setThemePreference, toggleThemeMode };
}

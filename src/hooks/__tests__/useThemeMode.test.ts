import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  getNextThemePreference,
  parseThemePreference,
  resolveThemeMode,
  useThemeMode,
} from "../useThemeMode";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function createMatchMediaMock(initialDark: boolean) {
  let matches = initialDark;
  const listeners = new Set<(e: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (_type: string, listener: (e: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: (e: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    addListener: (listener: (e: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeListener: (listener: (e: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;

  return {
    matchMedia: () => mql,
    setSystemDark(nextDark: boolean) {
      matches = nextDark;
      const event = { matches: nextDark, media: mql.media } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

describe("useThemeMode", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = "";
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("parses, resolves, and cycles theme preferences cleanly", () => {
    expect(parseThemePreference(null)).toBe("auto");
    expect(parseThemePreference("invalid")).toBe("auto");
    expect(parseThemePreference("auto")).toBe("auto");
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");

    expect(resolveThemeMode("auto", true)).toBe("dark");
    expect(resolveThemeMode("auto", false)).toBe("light");
    expect(resolveThemeMode("light", true)).toBe("light");
    expect(resolveThemeMode("dark", false)).toBe("dark");

    expect(getNextThemePreference("auto")).toBe("light");
    expect(getNextThemePreference("light")).toBe("dark");
    expect(getNextThemePreference("dark")).toBe("auto");
  });

  it("defaults to auto, tracks system dark mode changes, and respects manual overrides", () => {
    const mediaMock = createMatchMediaMock(false);
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: mediaMock.matchMedia,
    });

    function ThemeHarness() {
      const { themeMode, themePreference, toggleThemeMode } = useThemeMode();
      return createElement(
        "button",
        {
          type: "button",
          onClick: toggleThemeMode,
          "data-pref": themePreference,
        },
        themeMode
      );
    }

    act(() => {
      root.render(createElement(ThemeHarness));
    });

    const btn = container.querySelector("button")!;
    expect(btn.dataset.pref).toBe("auto");
    expect(btn.textContent).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // System switches to dark while preference is auto
    act(() => {
      mediaMock.setSystemDark(true);
    });
    expect(btn.dataset.pref).toBe("auto");
    expect(btn.textContent).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    // Toggle auto -> light (ignores subsequent system changes)
    act(() => {
      btn.click();
    });
    expect(btn.dataset.pref).toBe("light");
    expect(btn.textContent).toBe("light");
    expect(window.localStorage.getItem("sekai-theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    act(() => {
      mediaMock.setSystemDark(false);
    });
    expect(btn.textContent).toBe("light");

    // Toggle light -> dark
    act(() => {
      btn.click();
    });
    expect(btn.dataset.pref).toBe("dark");
    expect(btn.textContent).toBe("dark");
    expect(window.localStorage.getItem("sekai-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    // Toggle dark -> auto (follows current system = light)
    act(() => {
      btn.click();
    });
    expect(btn.dataset.pref).toBe("auto");
    expect(btn.textContent).toBe("light");
    expect(window.localStorage.getItem("sekai-theme")).toBe("auto");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

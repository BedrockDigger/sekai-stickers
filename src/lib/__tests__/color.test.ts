import { describe, expect, it } from "vitest";
import { CHARACTER_LIST } from "../../data/units";
import {
  DARK_SURFACE_HEX,
  LIGHT_SURFACE_HEX,
  buildThemeTokens,
  getContrastRatio,
} from "../color";

describe("dynamic character color tokens", () => {
  it("maintains WCAG AA text contrast (>= 4.5:1) for all 26 characters in dark and light modes", () => {
    for (const char of CHARACTER_LIST) {
      const darkTokens = buildThemeTokens(char.color, "dark");
      expect(darkTokens["--accent-hex"]).toBe(char.color);
      expect(darkTokens["--accent-rgb"]).toMatch(/^\d+, \d+, \d+$/);
      expect(
        getContrastRatio(darkTokens["--accent-text"], DARK_SURFACE_HEX)
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        getContrastRatio(darkTokens["--accent-on-solid"], darkTokens["--accent-solid"])
      ).toBeGreaterThanOrEqual(4.5);

      const lightTokens = buildThemeTokens(char.color, "light");
      expect(
        getContrastRatio(lightTokens["--accent-text"], LIGHT_SURFACE_HEX)
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        getContrastRatio(lightTokens["--accent-on-solid"], lightTokens["--accent-solid"])
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});

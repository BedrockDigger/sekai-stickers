import type { ThemeMode } from "../types/sticker";

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export const DARK_SURFACE_HEX = "#0e1017";
export const LIGHT_SURFACE_HEX = "#f6f8fc";

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  const parsed = clean.padEnd(6, "0").slice(0, 6);
  return {
    r: parseInt(parsed.slice(0, 2), 16) || 0,
    g: parseInt(parsed.slice(2, 4), 16) || 0,
    b: parseInt(parsed.slice(4, 6), 16) || 0,
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  if (s === 0) {
    const gray = Math.round(l * 255);
    return rgbToHex({ r: gray, g: gray, b: gray });
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return rgbToHex({
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  });
}

export function getRelativeLuminance({ r, g, b }: RgbColor): number {
  const toLinear = (v: number) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hexToRgb(hex1));
  const l2 = getRelativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function tuneForContrast(
  h: number,
  s: number,
  initialL: number,
  bgHex: string,
  direction: "lighter" | "darker",
  minRatio: number
): string {
  let l = initialL;
  let candidate = hslToHex(h, s, l);
  let steps = 0;
  while (getContrastRatio(candidate, bgHex) < minRatio && steps < 40) {
    l = direction === "lighter" ? Math.min(0.96, l + 0.02) : Math.max(0.12, l - 0.02);
    candidate = hslToHex(h, s, l);
    steps++;
    if ((direction === "lighter" && l >= 0.96) || (direction === "darker" && l <= 0.12)) {
      break;
    }
  }
  return candidate;
}

export function buildThemeTokens(characterHex: string, mode: ThemeMode): Record<string, string> {
  const rgb = hexToRgb(characterHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const bgHex = mode === "dark" ? DARK_SURFACE_HEX : LIGHT_SURFACE_HEX;

  const accentText =
    mode === "dark"
      ? tuneForContrast(hsl.h, Math.min(0.92, Math.max(0.55, hsl.s)), Math.max(0.68, hsl.l), bgHex, "lighter", 4.6)
      : tuneForContrast(hsl.h, Math.min(0.92, Math.max(0.55, hsl.s)), Math.min(0.38, hsl.l), bgHex, "darker", 4.6);

  const solidL =
    mode === "dark"
      ? Math.min(0.68, Math.max(0.5, hsl.l))
      : Math.min(0.52, Math.max(0.38, hsl.l));
  const accentSolid = hslToHex(hsl.h, Math.min(0.95, Math.max(0.5, hsl.s)), solidL);

  const whiteContrast = getContrastRatio(accentSolid, "#ffffff");
  const darkContrast = getContrastRatio(accentSolid, "#0b0d12");
  const accentOnSolid = darkContrast >= whiteContrast ? "#0b0d12" : "#ffffff";

  return {
    "--accent-hex": characterHex,
    "--accent-rgb": `${rgb.r}, ${rgb.g}, ${rgb.b}`,
    "--accent-text": accentText,
    "--accent-solid": accentSolid,
    "--accent-on-solid": accentOnSolid,
  };
}

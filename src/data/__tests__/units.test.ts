import { describe, expect, it } from "vitest";
import {
  CHARACTER_LIST,
  DEFAULT_CHARACTER_INDEX,
  STICKERS,
  UNITS,
  formatCharacterName,
  getUnitForCharacter,
} from "../units";

describe("units and sticker data", () => {
  it("loads all 359 stickers with valid fields", () => {
    expect(STICKERS.length).toBe(359);
    for (const sticker of STICKERS) {
      expect(sticker.id).toBeTruthy();
      expect(sticker.name).toBeTruthy();
      expect(sticker.character).toBeTruthy();
      expect(sticker.img).toMatch(/\.png$/);
      expect(sticker.color).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(sticker.defaultText).toBeDefined();
    }
  });

  it("maps every sticker character to one of the 6 Project Sekai units", () => {
    const validUnitIds = new Set(UNITS.map((u) => u.id));
    const unitCharKeys = new Set(UNITS.flatMap((u) => u.characters));

    for (const sticker of STICKERS) {
      expect(unitCharKeys.has(sticker.character)).toBe(true);
      const unit = getUnitForCharacter(sticker.character);
      expect(validUnitIds.has(unit.id)).toBe(true);
    }

    expect(CHARACTER_LIST.length).toBe(26);
    expect(CHARACTER_LIST.reduce((sum, c) => sum + c.count, 0)).toBe(STICKERS.length);
  });

  it("points DEFAULT_CHARACTER_INDEX to Emu 13 Wonderhoy", () => {
    const def = STICKERS[DEFAULT_CHARACTER_INDEX];
    expect(def.name).toBe("Emu 13");
    expect(def.defaultText.text).toBe("Wonderhoy!");
  });

  it("formats character display names cleanly", () => {
    expect(formatCharacterName("airi")).toBe("Airi");
    expect(formatCharacterName("KAITO")).toBe("KAITO");
    expect(formatCharacterName("Meiko")).toBe("MEIKO");
  });
});

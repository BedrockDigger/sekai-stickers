import fs from "node:fs";
import path from "node:path";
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
  it("loads all 786 stickers with valid, unique fields and existing PNG assets", () => {
    expect(STICKERS.length).toBe(786);
    expect(STICKERS.length).toBeGreaterThan(700);

    const seenIds = new Set<string>();
    const seenNewIds = new Set<string>();
    const seenImgs = new Set<string>();
    const imgRoot = path.resolve(__dirname, "../../../public/img");

    for (const sticker of STICKERS) {
      expect(sticker.id).toBeTruthy();
      seenIds.add(sticker.id);
      if (Number(sticker.id) > 374) {
        expect(seenNewIds.has(sticker.id)).toBe(false);
        seenNewIds.add(sticker.id);
      }

      expect(sticker.name).toBeTruthy();
      expect(sticker.character).toBeTruthy();
      expect(sticker.img).toMatch(/\.png$/);
      expect(seenImgs.has(sticker.img)).toBe(false);
      seenImgs.add(sticker.img);

      expect(fs.existsSync(path.join(imgRoot, sticker.img))).toBe(true);
      expect(sticker.color).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(sticker.defaultText).toBeDefined();
    }

    // Legacy characters.json has one pre-existing duplicate id ("81" on Ena 16 & Haruka 01)
    expect(seenIds.size).toBe(STICKERS.length - 1);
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

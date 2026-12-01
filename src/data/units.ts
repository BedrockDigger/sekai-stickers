import rawCharacters from "../characters.json";
import type { CharacterMeta, CharacterSticker, UnitId, UnitInfo } from "../types/sticker";

export const STICKERS: CharacterSticker[] = rawCharacters as CharacterSticker[];

const emuDefaultIndex = STICKERS.findIndex((s) => s.name === "Emu 13");
export const DEFAULT_CHARACTER_INDEX = emuDefaultIndex >= 0 ? emuDefaultIndex : 0;

export const UNITS: UnitInfo[] = [
  {
    id: "vs",
    name: "Virtual Singers",
    shortName: "VS",
    color: "#33CCBB",
    characters: ["Miku", "Rin", "Len", "Luka", "Meiko", "KAITO"],
  },
  {
    id: "ln",
    name: "Leo/need",
    shortName: "L/n",
    color: "#4455DD",
    characters: ["Ichika", "Saki", "Honami", "Shiho"],
  },
  {
    id: "mmj",
    name: "MORE MORE JUMP!",
    shortName: "MMJ",
    color: "#88DD44",
    characters: ["Minori", "Haruka", "airi", "Shizuku"],
  },
  {
    id: "vbs",
    name: "Vivid BAD SQUAD",
    shortName: "VBS",
    color: "#EE1166",
    characters: ["Kohane", "an", "akito", "Touya"],
  },
  {
    id: "wxs",
    name: "Wonderlands×Showtime",
    shortName: "WxS",
    color: "#FF9900",
    characters: ["Tsukasa", "emu", "Nene", "Rui"],
  },
  {
    id: "n25",
    name: "Nightcord at 25:00",
    shortName: "N25",
    color: "#884499",
    characters: ["Kanade", "Mafuyu", "ena", "Mizuki"],
  },
];

const CHAR_TO_UNIT = new Map<string, UnitInfo>();
for (const unit of UNITS) {
  for (const ch of unit.characters) {
    CHAR_TO_UNIT.set(ch, unit);
  }
}

export function getUnitForCharacter(characterKey: string): UnitInfo {
  return CHAR_TO_UNIT.get(characterKey) ?? UNITS[0];
}

export function formatCharacterName(characterKey: string): string {
  if (characterKey === "KAITO" || characterKey === "MEIKO") return characterKey;
  if (characterKey === "Meiko") return "MEIKO";
  return characterKey.charAt(0).toUpperCase() + characterKey.slice(1);
}

const metaCounts = new Map<string, { color: string; count: number }>();
for (const s of STICKERS) {
  const existing = metaCounts.get(s.character);
  if (existing) {
    existing.count += 1;
  } else {
    metaCounts.set(s.character, { color: s.color, count: 1 });
  }
}

export const CHARACTER_LIST: CharacterMeta[] = UNITS.flatMap((unit) =>
  unit.characters.map((key) => {
    const info = metaCounts.get(key) ?? { color: unit.color, count: 0 };
    return {
      key,
      displayName: formatCharacterName(key),
      unitId: unit.id,
      color: info.color,
      count: info.count,
    };
  })
);

export const CHARACTER_META_MAP = new Map<string, CharacterMeta>(
  CHARACTER_LIST.map((m) => [m.key, m])
);

export function getCharactersForUnit(unitId: UnitId): CharacterMeta[] {
  if (unitId === "all") return CHARACTER_LIST;
  return CHARACTER_LIST.filter((c) => c.unitId === unitId);
}

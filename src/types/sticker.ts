export interface DefaultStickerText {
  text: string;
  x: number;
  y: number;
  r: number;
  s: number;
}

export interface CharacterSticker {
  id: string;
  name: string;
  character: string;
  img: string;
  color: string;
  defaultText: DefaultStickerText;
}

export type UnitId = "all" | "vs" | "ln" | "mmj" | "vbs" | "wxs" | "n25";

export interface UnitInfo {
  id: Exclude<UnitId, "all">;
  name: string;
  shortName: string;
  color: string;
  characters: string[];
}

export interface CharacterMeta {
  key: string;
  displayName: string;
  unitId: Exclude<UnitId, "all">;
  color: string;
  count: number;
}

export type ExportScale = 1 | 2;
export type ThemeMode = "dark" | "light";
export type ThemePreference = "auto" | "light" | "dark";

export interface ToastMessage {
  id: number;
  type: "success" | "error";
  message: string;
}

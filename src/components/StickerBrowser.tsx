import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, X } from "lucide-react";
import {
  STICKERS,
  UNITS,
  formatCharacterName,
  getCharactersForUnit,
  getUnitForCharacter,
} from "../data/units";
import type { UnitId } from "../types/sticker";

interface StickerBrowserProps {
  open: boolean;
  selectedIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function StickerBrowser({
  open,
  selectedIndex,
  onSelect,
  onClose,
}: StickerBrowserProps) {
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState<UnitId>("all");
  const [characterFilter, setCharacterFilter] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const unitCharacters = useMemo(
    () => getCharactersForUnit(unitFilter),
    [unitFilter]
  );

  const filteredStickers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STICKERS.reduce<Array<{ index: number; sticker: (typeof STICKERS)[number] }>>(
      (acc, sticker, index) => {
        const unit = getUnitForCharacter(sticker.character);
        if (unitFilter !== "all" && unit.id !== unitFilter) return acc;
        if (characterFilter && sticker.character !== characterFilter) return acc;

        if (q.length > 0) {
          const matchesQuery =
            q === sticker.id.toLowerCase() ||
            sticker.name.toLowerCase().includes(q) ||
            sticker.character.toLowerCase().includes(q) ||
            sticker.defaultText.text.toLowerCase().includes(q) ||
            unit.name.toLowerCase().includes(q);
          if (!matchesQuery) return acc;
        }

        acc.push({ index, sticker });
        return acc;
      },
      []
    );
  }, [search, unitFilter, characterFilter]);

  if (!open) return null;

  const handleUnitChange = (nextUnit: UnitId) => {
    setUnitFilter(nextUnit);
    if (characterFilter) {
      const charUnit = getUnitForCharacter(characterFilter);
      if (nextUnit !== "all" && charUnit.id !== nextUnit) {
        setCharacterFilter(null);
      }
    }
  };

  const clearFilters = () => {
    setSearch("");
    setUnitFilter("all");
    setCharacterFilter(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sticker-browser-title"
      onClick={onClose}
    >
      <div
        className="glass-modal w-full sm:max-w-4xl h-[90dvh] sm:h-[85vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[var(--glass-border)] shrink-0">
          <div>
            <h2 id="sticker-browser-title" className="text-base sm:text-lg font-semibold">
              Browse Stickers
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Showing {filteredStickers.length} of {STICKERS.length} stamps
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close sticker browser"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search + Filter Controls */}
        <div className="px-4 sm:px-6 pt-3 pb-2.5 space-y-2.5 border-b border-[var(--glass-border)] shrink-0">
          {/* Single-line Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              id="picker-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by character, sticker name, caption, or ID..."
              className="w-full min-h-[42px] pl-10 pr-10 rounded-xl bg-[var(--surface-muted)] border border-[var(--glass-border)] text-sm focus:outline-none focus:ring-2"
              style={{
                // @ts-expect-error Tailwind focus ring custom property
                "--tw-ring-color": "rgba(var(--accent-rgb), 0.55)",
              }}
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Unit Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => handleUnitChange("all")}
              className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                unitFilter === "all"
                  ? "border-transparent shadow-xs"
                  : "border-[var(--glass-border)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
              style={
                unitFilter === "all"
                  ? {
                      backgroundColor: "var(--accent-solid)",
                      color: "var(--accent-on-solid)",
                    }
                  : undefined
              }
            >
              All Units
            </button>
            {UNITS.map((unit) => {
              const active = unitFilter === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleUnitChange(unit.id)}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border flex items-center gap-1.5 ${
                    active
                      ? "border-transparent shadow-xs"
                      : "border-[var(--glass-border)] bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--accent-solid)",
                          color: "var(--accent-on-solid)",
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? "currentColor" : unit.color }}
                  />
                  <span>{unit.name}</span>
                </button>
              );
            })}
          </div>

          {/* Character Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {unitCharacters.map((char) => {
              const active = characterFilter === char.key;
              return (
                <button
                  key={char.key}
                  type="button"
                  onClick={() =>
                    setCharacterFilter(active ? null : char.key)
                  }
                  className={`min-h-[32px] px-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border flex items-center gap-1.5 ${
                    active
                      ? "border-transparent"
                      : "border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10"
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: "rgba(var(--accent-rgb), 0.2)",
                          borderColor: "rgba(var(--accent-rgb), 0.65)",
                          color: "var(--accent-text)",
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: char.color }}
                  />
                  <span>{char.displayName}</span>
                  <span className="text-[10px] opacity-70">{char.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticker Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filteredStickers.length === 0 ? (
            <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm text-[var(--text-secondary)]">
                No stickers matched your current search or filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-solid)",
                  color: "var(--accent-on-solid)",
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-3">
              {filteredStickers.map(({ index, sticker }) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={`${sticker.id}-${index}`}
                    type="button"
                    onClick={() => {
                      onSelect(index);
                      onClose();
                    }}
                    className={`group relative rounded-2xl p-2 border text-left transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? "shadow-md"
                        : "border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 hover:-translate-y-0.5"
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: "rgba(var(--accent-rgb), 0.16)",
                            borderColor: "var(--accent-solid)",
                          }
                        : undefined
                    }
                    aria-label={`Select ${sticker.name} (${formatCharacterName(sticker.character)})`}
                  >
                    {isSelected && (
                      <span
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs"
                        style={{
                          backgroundColor: "var(--accent-solid)",
                          color: "var(--accent-on-solid)",
                        }}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                    <div className="w-full aspect-[296/256] flex items-center justify-center overflow-hidden rounded-xl">
                      <img
                        src={`/img/${sticker.img}`}
                        alt={sticker.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <span className="w-full text-center text-[11px] font-medium truncate">
                      {sticker.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

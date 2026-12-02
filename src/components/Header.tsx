import { Github, Info, Monitor, Moon, Sun } from "lucide-react";
import { STICKERS } from "../data/units";
import type { CharacterSticker, ThemeMode, ThemePreference } from "../types/sticker";

interface HeaderProps {
  sticker: CharacterSticker;
  themeMode: ThemeMode;
  themePreference: ThemePreference;
  onToggleTheme: () => void;
  onOpenCredits: () => void;
}

export function Header({
  sticker,
  themeMode,
  themePreference,
  onToggleTheme,
  onOpenCredits,
}: HeaderProps) {
  const themeLabel =
    themePreference === "auto"
      ? "Auto"
      : themePreference === "light"
        ? "Light"
        : "Dark";

  const themeTitle =
    themePreference === "auto"
      ? `Theme: Auto (${themeMode === "dark" ? "Dark" : "Light"}) — switch to Light`
      : themePreference === "light"
        ? "Theme: Light — switch to Dark"
        : "Theme: Dark — switch to Auto";

  return (
    <header className="studio-header animate-glass-enter w-full max-w-6xl mx-auto studio-safe-x pt-2 sm:pt-5">
      <div className="studio-header-bar glass-panel rounded-[18px] sm:rounded-3xl p-1.5 sm:p-3 flex items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div
            key={sticker.id}
            className="animate-sticker-pop w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center transition-colors duration-300"
            style={{
              backgroundColor: "rgba(var(--accent-rgb), 0.18)",
              borderColor: "rgba(var(--accent-rgb), 0.45)",
              boxShadow: "0 4px 14px -4px rgba(var(--accent-rgb), 0.45)",
            }}
          >
            <img
              src={`/img/${sticker.img}`}
              alt={sticker.name}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-xl leading-tight truncate tracking-wide">
              <span className="sm:hidden">Sekai </span>
              <span className="hidden sm:inline">Project Sekai </span>
              <span
                className="transition-colors duration-300"
                style={{ color: "var(--accent-text)" }}
              >
                Stickers
              </span>
            </h1>
            <p className="hidden sm:block text-[11px] text-[var(--text-secondary)] leading-none mt-0.5">
              Custom Stamp Studio · {STICKERS.length} Stickers
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0" aria-label="Studio actions">
          <button
            type="button"
            onClick={onToggleTheme}
            className="studio-header-btn group glass-control h-9 min-w-[36px] sm:h-10 sm:min-w-[40px] sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
            aria-label={themeTitle}
            title={themeTitle}
          >
            {themePreference === "auto" ? (
              <Monitor
                className="w-4 h-4 transition-transform duration-200 group-hover:scale-110"
                style={{ color: "var(--accent-text)" }}
              />
            ) : themePreference === "light" ? (
              <Sun className="w-4 h-4 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-300 transition-transform duration-300 group-hover:-rotate-12" />
            )}
            <span className="hidden md:inline">{themeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCredits}
            className="studio-header-btn group glass-control h-9 min-w-[36px] sm:h-10 sm:min-w-[40px] sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
            aria-label="Credits and info"
            title="Credits & Info"
          >
            <Info className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            <span className="hidden md:inline">Credits</span>
          </button>

          <a
            href="https://github.com/BedrockDigger/sekai-stickers"
            target="_blank"
            rel="noopener noreferrer"
            className="studio-header-btn group glass-control h-9 min-w-[36px] sm:h-10 sm:min-w-[40px] sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium"
            aria-label="View source on GitHub"
            title="Star on GitHub"
          >
            <Github className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            <span className="hidden md:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

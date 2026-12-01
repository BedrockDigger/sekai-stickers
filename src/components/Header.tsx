import { Github, Info, Moon, Sun } from "lucide-react";
import type { CharacterSticker, ThemeMode } from "../types/sticker";

interface HeaderProps {
  sticker: CharacterSticker;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onOpenCredits: () => void;
}

export function Header({
  sticker,
  themeMode,
  onToggleTheme,
  onOpenCredits,
}: HeaderProps) {
  return (
    <header className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
      <div className="glass-panel rounded-2xl px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center transition-colors duration-300"
            style={{
              backgroundColor: "rgba(var(--accent-rgb), 0.16)",
              borderColor: "rgba(var(--accent-rgb), 0.4)",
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
              <span style={{ color: "var(--accent-text)" }}>Stickers</span>
            </h1>
            <p className="hidden sm:block text-[11px] text-[var(--text-secondary)] leading-none mt-0.5">
              Custom Stamp Studio · 359 Stickers
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0" aria-label="Studio actions">
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-colors border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            aria-label={themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={themeMode === "dark" ? "Light mode" : "Dark mode"}
          >
            {themeMode === "dark" ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
            <span className="hidden md:inline">
              {themeMode === "dark" ? "Light" : "Dark"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCredits}
            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-colors border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Credits and info"
            title="Credits & Info"
          >
            <Info className="w-4 h-4" />
            <span className="hidden md:inline">Credits</span>
          </button>

          <a
            href="https://github.com/BedrockDigger/sekai-stickers"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-medium transition-colors border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10"
            aria-label="View source on GitHub"
            title="Star on GitHub"
          >
            <Github className="w-4 h-4" />
            <span className="hidden md:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

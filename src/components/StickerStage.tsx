import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Download,
  Grid2x2,
  Move,
  RefreshCw,
  Shuffle,
} from "lucide-react";
import { formatCharacterName, getUnitForCharacter } from "../data/units";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  renderSticker,
  type RenderOptions,
} from "../lib/canvasRenderer";
import type { CharacterSticker, ExportScale } from "../types/sticker";

interface StickerStageProps {
  sticker: CharacterSticker;
  image: HTMLImageElement | null;
  imageLoading: boolean;
  imageError: boolean;
  onRetryImage: () => void;
  renderOptions: RenderOptions;
  exportScale: ExportScale;
  onExportScaleChange: (scale: ExportScale) => void;
  onPositionChange: (x: number, y: number) => void;
  onOpenBrowser: () => void;
  onRandomSticker: () => void;
  onCopy: () => Promise<void>;
  onDownload: () => Promise<void>;
}

export function StickerStage({
  sticker,
  image,
  imageLoading,
  imageError,
  onRetryImage,
  renderOptions,
  exportScale,
  onExportScaleChange,
  onPositionChange,
  onOpenBrowser,
  onRandomSticker,
  onCopy,
  onDownload,
}: StickerStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr =
      typeof window !== "undefined" ? Math.max(window.devicePixelRatio || 1, 2) : 2;
    renderSticker(ctx, renderOptions, dpr);
  }, [renderOptions]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.setPointerCapture(e.pointerId);
      draggingRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: renderOptions.x,
        startY: renderOptions.y,
      };
      setIsDragging(true);
    },
    [renderOptions.x, renderOptions.y]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = draggingRef.current;
      const canvas = canvasRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !canvas) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dx = ((e.clientX - drag.startClientX) / rect.width) * CANVAS_WIDTH;
      const dy = ((e.clientY - drag.startClientY) / rect.height) * CANVAS_HEIGHT;

      const nextX = Math.max(0, Math.min(CANVAS_WIDTH, Math.round(drag.startX + dx)));
      const nextY = Math.max(0, Math.min(CANVAS_HEIGHT, Math.round(drag.startY + dy)));
      onPositionChange(nextX, nextY);
    },
    [onPositionChange]
  );

  const handlePointerUpOrCancel = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = draggingRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const canvas = canvasRef.current;
      if (canvas && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      draggingRef.current = null;
      setIsDragging(false);
    },
    []
  );

  const handleRandomClick = useCallback(() => {
    setIsShuffling(false);
    window.requestAnimationFrame(() => setIsShuffling(true));
    onRandomSticker();
  }, [onRandomSticker]);

  const unit = getUnitForCharacter(sticker.character);
  const charDisplayName = formatCharacterName(sticker.character);

  return (
    <section aria-label="Sticker preview and export">
      <div className="studio-stage-card glass-panel rounded-[20px] sm:rounded-3xl p-2 sm:p-5 space-y-2 sm:space-y-4">
        {/* Active sticker header bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div
              key={sticker.id}
              className="animate-sticker-pop w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 border transition-colors duration-300"
              style={{
                backgroundColor: "rgba(var(--accent-rgb), 0.16)",
                borderColor: "rgba(var(--accent-rgb), 0.42)",
              }}
            >
              <img
                src={`/img/${sticker.img}`}
                alt={sticker.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-semibold leading-tight truncate">
                {sticker.name}
              </p>
              <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] flex items-center gap-1.5 min-w-0 mt-0.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: "var(--accent-solid)" }}
                />
                <span className="truncate">
                  {charDisplayName} · {unit.name}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRandomClick}
              className="studio-action-btn glass-control min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Random sticker"
              aria-label="Pick a random sticker"
            >
              <Shuffle
                onAnimationEnd={() => setIsShuffling(false)}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isShuffling ? "animate-shuffle-flip" : ""}`}
              />
              <span className="hidden sm:inline studio-landscape-hide">Random</span>
            </button>

            <button
              type="button"
              onClick={onOpenBrowser}
              className="studio-action-btn glass-accent-btn min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <Grid2x2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Browse</span>
            </button>
          </div>
        </div>

        {/* Sticker Canvas Stage */}
        <div className="relative flex justify-center">
          <div
            className={`studio-canvas-frame relative w-full max-w-[244px] sm:max-w-[296px] lg:max-w-[390px] aspect-[296/256] rounded-2xl overflow-hidden sticker-checkerboard border transition-all duration-300 ${
              isDragging ? "scale-[1.015]" : ""
            }`}
            style={{
              borderColor: isDragging
                ? "rgba(var(--accent-rgb), 0.78)"
                : "rgba(var(--accent-rgb), 0.42)",
              boxShadow: isDragging
                ? "0 20px 44px -12px rgba(var(--accent-rgb), 0.52), inset 0 1px 0 0 var(--glass-highlight)"
                : "0 14px 36px -14px rgba(var(--accent-rgb), 0.32), inset 0 1px 0 0 var(--glass-highlight)",
            }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUpOrCancel}
              onPointerCancel={handlePointerUpOrCancel}
              className="w-full h-full block select-none cursor-grab active:cursor-grabbing"
              style={{ touchAction: "none" }}
              aria-label="Sticker canvas. Drag to move text position."
            />

            {/* Loading shimmer overlay */}
            {imageLoading && !image && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 backdrop-blur-md">
                <div
                  className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "var(--accent-solid)", borderTopColor: "transparent" }}
                />
                <span className="text-xs font-medium text-white/90">
                  Loading sticker...
                </span>
              </div>
            )}

            {/* Image error fallback */}
            {imageError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center bg-black/45 backdrop-blur-md">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <p className="text-xs font-medium text-white">
                  Failed to load sticker artwork
                </p>
                <button
                  type="button"
                  onClick={onRetryImage}
                  className="min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            )}

            {/* Drag hint or live coordinate HUD */}
            {!imageError && (
              <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-medium">
                <span
                  className={`px-2 py-0.5 rounded-full backdrop-blur-xl border text-white/95 flex items-center gap-1 transition-colors duration-200 ${
                    isDragging
                      ? "bg-black/65 border-white/30"
                      : "bg-black/45 border-white/15"
                  }`}
                >
                  <Move className="w-3 h-3" />
                  {isDragging
                    ? `X: ${renderOptions.x} · Y: ${renderOptions.y}`
                    : "Drag text"}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-black/45 border border-white/15 text-white/90 backdrop-blur-xl tabular-nums">
                  {exportScale === 2 ? "592×512" : "296×256"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Export & Actions Bar */}
        <div className="studio-export-bar flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Animated 1x / 2x Resolution Toggle */}
          <div
            className="relative grid grid-cols-2 rounded-xl p-0.5 sm:p-1 shrink-0 bg-[var(--surface-muted)] border border-[var(--control-border)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]"
            role="group"
            aria-label="Export resolution"
          >
            <span
              aria-hidden="true"
              className={`absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] sm:top-1 sm:bottom-1 sm:left-1 sm:w-[calc(50%-4px)] rounded-[10px] sm:rounded-lg bg-[var(--pill-active-bg)] border border-[var(--pill-active-border)] shadow-sm transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                exportScale === 2 ? "translate-x-full" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              onClick={() => onExportScaleChange(1)}
              className={`studio-action-btn studio-scale-btn relative z-10 min-h-[30px] sm:min-h-[36px] px-2 sm:px-3 rounded-[10px] sm:rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                exportScale === 1
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              1×
            </button>
            <button
              type="button"
              onClick={() => onExportScaleChange(2)}
              className={`studio-action-btn studio-scale-btn relative z-10 min-h-[30px] sm:min-h-[36px] px-2 sm:px-2.5 rounded-[10px] sm:rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                exportScale === 2
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              2× HD
            </button>
          </div>

          <div className="studio-export-actions flex-1 flex items-center gap-1.5 sm:gap-2 min-w-0 sm:min-w-[216px]">
            <button
              type="button"
              onClick={onCopy}
              disabled={!image}
              className="studio-action-btn glass-control flex-[0.85] min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap disabled:opacity-45 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Copy</span>
            </button>

            <button
              type="button"
              onClick={onDownload}
              disabled={!image}
              className="studio-action-btn glass-accent-btn flex-[1.25] min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap disabled:opacity-45 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

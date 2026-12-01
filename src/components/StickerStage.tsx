import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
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
  copiedRecently: boolean;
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
  copiedRecently,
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

  const unit = getUnitForCharacter(sticker.character);
  const charDisplayName = formatCharacterName(sticker.character);

  return (
    <section aria-label="Sticker preview and export">
      <div className="glass-panel rounded-3xl p-2.5 sm:p-5 space-y-2.5 sm:space-y-4">
        {/* Active sticker header bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 border"
              style={{
                backgroundColor: "rgba(var(--accent-rgb), 0.14)",
                borderColor: "rgba(var(--accent-rgb), 0.35)",
              }}
            >
              <img
                src={`/img/${sticker.img}`}
                alt={sticker.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-semibold truncate">
                  {sticker.name}
                </span>
                <span
                  className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                  style={{
                    backgroundColor: "rgba(var(--accent-rgb), 0.16)",
                    color: "var(--accent-text)",
                  }}
                >
                  {unit.shortName}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] truncate">
                {charDisplayName} · {unit.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onRandomSticker}
              className="min-h-[40px] min-w-[40px] sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Random sticker"
              aria-label="Pick a random sticker"
            >
              <Shuffle className="w-4 h-4" />
              <span className="hidden sm:inline">Random</span>
            </button>

            <button
              type="button"
              onClick={onOpenBrowser}
              className="min-h-[40px] px-3 sm:px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
              style={{
                backgroundColor: "var(--accent-solid)",
                color: "var(--accent-on-solid)",
              }}
            >
              <Grid2x2 className="w-4 h-4" />
              <span>Browse</span>
            </button>
          </div>
        </div>

        {/* Sticker Canvas Stage */}
        <div className="relative flex justify-center">
          <div
            className="relative w-full max-w-[196px] sm:max-w-[290px] lg:max-w-[390px] aspect-[296/256] rounded-2xl overflow-hidden sticker-checkerboard border transition-shadow duration-300"
            style={{
              borderColor: "rgba(var(--accent-rgb), 0.4)",
              boxShadow: "0 14px 36px -14px rgba(var(--accent-rgb), 0.35)",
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
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/20 backdrop-blur-[2px]">
                <div
                  className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "var(--accent-solid)", borderTopColor: "transparent" }}
                />
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Loading sticker...
                </span>
              </div>
            )}

            {/* Image error fallback */}
            {imageError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center bg-black/40 backdrop-blur-sm">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <p className="text-xs font-medium text-white">
                  Failed to load sticker artwork
                </p>
                <button
                  type="button"
                  onClick={onRetryImage}
                  className="min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            )}

            {/* Drag hint or live coordinate HUD */}
            {!imageError && (
              <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-medium">
                <span className="px-2 py-0.5 rounded-full bg-black/55 text-white/90 backdrop-blur-md flex items-center gap-1">
                  <Move className="w-3 h-3" />
                  {isDragging
                    ? `X: ${renderOptions.x} · Y: ${renderOptions.y}`
                    : "Drag text"}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-black/55 text-white/80 backdrop-blur-md tabular-nums">
                  {exportScale === 2 ? "592×512" : "296×256"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Export & Actions Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 1x / 2x Resolution Toggle */}
          <div
            className="inline-flex rounded-xl p-1 border border-[var(--glass-border)] bg-[var(--surface-muted)] shrink-0"
            role="group"
            aria-label="Export resolution"
          >
            <button
              type="button"
              onClick={() => onExportScaleChange(1)}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                exportScale === 1
                  ? "bg-white/90 text-slate-900 dark:bg-white/15 dark:text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              1×
            </button>
            <button
              type="button"
              onClick={() => onExportScaleChange(2)}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                exportScale === 2
                  ? "bg-white/90 text-slate-900 dark:bg-white/15 dark:text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              2× HD
            </button>
          </div>

          <div className="flex-1 flex items-center gap-2 min-w-[180px]">
            <button
              type="button"
              onClick={onCopy}
              disabled={!image}
              className="flex-1 min-h-[44px] px-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-45 transition-colors cursor-pointer"
            >
              {copiedRecently ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownload}
              disabled={!image}
              className="flex-1 min-h-[44px] px-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-45 transition-opacity hover:opacity-90 cursor-pointer shadow-sm"
              style={{
                backgroundColor: "var(--accent-solid)",
                color: "var(--accent-on-solid)",
              }}
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

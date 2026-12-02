import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronDown,
  CornerDownLeft,
  Eraser,
  Link2,
  Palette,
  RotateCcw,
  Sparkles,
  Type,
  Unlink2,
} from "lucide-react";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../lib/canvasRenderer";

interface EditorControlsProps {
  text: string;
  onTextChange: (text: string) => void;
  keepTextOnSwitch: boolean;
  onKeepTextChange: (keep: boolean) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  lineSpacing: number;
  autoLineSpacing: boolean;
  onLineSpacingChange: (spacing: number) => void;
  onResetLineSpacingAuto: () => void;
  textColor: string;
  officialColor: string;
  onTextColorChange: (color: string) => void;
  rotationDeg: number;
  onRotationChange: (deg: number) => void;
  x: number;
  y: number;
  onPositionChange: (x: number, y: number) => void;
  curved: boolean;
  onCurvedChange: (curved: boolean) => void;
  curveStrength: number;
  onCurveStrengthChange: (strength: number) => void;
  onResetDefaults: () => void;
}

interface SliderRowProps {
  id: string;
  label: string;
  mobileLabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  onChange: (value: number) => void;
  ariaDescribedBy?: string;
  quickAction?: { label: string; icon?: ReactNode; title?: string; onClick: () => void };
}

function SliderRow({
  id,
  label,
  mobileLabel,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
  ariaDescribedBy,
  quickAction,
}: SliderRowProps) {
  return (
    <div className="space-y-0.5 cozy:space-y-1 min-w-0">
      <div className="flex items-center justify-between gap-1.5 cozy:gap-2">
        <label htmlFor={id} className="text-xs cozy:text-sm font-medium truncate">
          {mobileLabel ? (
            <>
              <span className="cozy:hidden">{mobileLabel}</span>
              <span className="hidden cozy:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </label>
        <div className="flex items-center gap-1 cozy:gap-1.5 shrink-0">
          {quickAction && (
            <button
              type="button"
              onClick={quickAction.onClick}
              title={quickAction.title}
              className="glass-control text-[11px] font-medium px-1.5 cozy:px-2 py-0.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
            >
              {quickAction.icon}
              <span>{quickAction.label}</span>
            </button>
          )}
          <span className="text-[11px] cozy:text-xs font-semibold tabular-nums text-[var(--text-secondary)] min-w-[2.25rem] cozy:min-w-[2.75rem] text-right select-none">
            {displayValue}
          </span>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-describedby={ariaDescribedBy}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider"
      />
    </div>
  );
}

interface ToggleSwitchProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

function ToggleSwitch({ id, checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-0.5 cozy:py-1">
      <label htmlFor={id} className="cursor-pointer select-none min-w-0">
        <span className="block text-xs cozy:text-sm font-medium">{label}</span>
        {description && (
          <span className="hidden cozy:block text-[11px] text-[var(--text-secondary)]">
            {description}
          </span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 cozy:h-7 cozy:w-12 shrink-0 items-center rounded-full border transition-all duration-200 cursor-pointer"
        style={{
          backgroundColor: checked ? "var(--accent-solid)" : "var(--track-bg)",
          borderColor: checked ? "rgba(255, 255, 255, 0.28)" : "var(--track-border)",
          boxShadow: checked
            ? "0 4px 14px -2px rgba(var(--accent-rgb), 0.55), inset 0 1px 0 rgba(255,255,255,0.3)"
            : "inset 0 1px 2px rgba(0,0,0,0.16)",
        }}
      >
        <span
          className={`inline-block h-4 w-4 cozy:h-5 cozy:w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            checked ? "translate-x-5 cozy:translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export function EditorControls({
  text,
  onTextChange,
  keepTextOnSwitch,
  onKeepTextChange,
  fontSize,
  onFontSizeChange,
  lineSpacing,
  autoLineSpacing,
  onLineSpacingChange,
  onResetLineSpacingAuto,
  textColor,
  officialColor,
  onTextColorChange,
  rotationDeg,
  onRotationChange,
  x,
  y,
  onPositionChange,
  curved,
  onCurvedChange,
  curveStrength,
  onCurveStrengthChange,
  onResetDefaults,
}: EditorControlsProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const isCustomColor = textColor.toLowerCase() !== officialColor.toLowerCase();
  const lineCount = text.split(/\r?\n/).length;
  const isMultiline = lineCount > 1;

  const updateScrollHint = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    setHasMoreBelow(rect.bottom > viewportHeight + 16 && rect.top < viewportHeight - 24);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    updateScrollHint();
    const rafId = window.requestAnimationFrame(updateScrollHint);
    const settleTimer = window.setTimeout(updateScrollHint, 520);

    window.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint);
    window.visualViewport?.addEventListener("resize", updateScrollHint);
    window.visualViewport?.addEventListener("scroll", updateScrollHint);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollHint);
      observer.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
      window.visualViewport?.removeEventListener("resize", updateScrollHint);
      window.visualViewport?.removeEventListener("scroll", updateScrollHint);
      observer?.disconnect();
    };
  }, [updateScrollHint, curved]);

  const handleScrollDown = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const remaining = Math.max(0, el.getBoundingClientRect().bottom - viewportHeight + 16);
    const step = Math.max(220, Math.round(viewportHeight * 0.65));
    window.scrollBy({
      top: remaining <= step * 1.35 ? remaining : step,
      behavior: "smooth",
    });
  }, []);

  const handleInsertNewLine = () => {
    const el = textareaRef.current;
    if (!el || document.activeElement !== el) {
      const next = `${text}\n`;
      onTextChange(next);
      window.requestAnimationFrame(() => {
        el?.focus();
        el?.setSelectionRange(next.length, next.length);
      });
      return;
    }

    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? start;
    const next = `${text.slice(0, start)}\n${text.slice(end)}`;
    onTextChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Sticker customization controls"
      className="relative"
    >
      <div className="glass-panel rounded-[20px] cozy:rounded-3xl p-2.5 cozy:p-6 space-y-3 cozy:space-y-5">
        {/* Caption Input Section */}
        <div className="space-y-2 cozy:space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="main-text-input"
              className="flex items-center gap-1.5 cozy:gap-2 text-xs cozy:text-sm font-semibold"
            >
              <Type className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
              <span>Sticker Text</span>
              {isMultiline && (
                <span
                  className="animate-sticker-pop text-[11px] font-medium tabular-nums select-none"
                  style={{ color: "var(--accent-text)" }}
                >
                  · {lineCount} lines
                </span>
              )}
            </label>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleInsertNewLine}
                className="glass-control text-[11px] cozy:text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 px-2 py-0.5 cozy:px-2.5 cozy:py-1 rounded-lg cursor-pointer whitespace-nowrap"
                title="Insert a new line"
              >
                <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />
                <span>New line</span>
              </button>
              {text.length > 0 && (
                <button
                  type="button"
                  onClick={() => onTextChange("")}
                  className="glass-control text-[11px] cozy:text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 px-2 py-0.5 cozy:px-2.5 cozy:py-1 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Eraser className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            ref={textareaRef}
            id="main-text-input"
            name="text"
            rows={2}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Type your sticker caption (press Enter for a new line)..."
            className="w-full rounded-xl cozy:rounded-2xl px-3 py-2 cozy:px-3.5 cozy:py-2.5 text-sm cozy:text-base bg-[var(--control-bg)] backdrop-blur-md border border-[var(--control-border)] shadow-[inset_0_1px_0_0_var(--glass-highlight)] focus:outline-none focus:ring-2 transition-all resize-y min-h-[52px] cozy:min-h-[68px]"
            style={{
              // @ts-expect-error CSS custom property for Tailwind ring color
              "--tw-ring-color": "rgba(var(--accent-rgb), 0.55)",
            }}
          />

          <ToggleSwitch
            id="keep-text-switch"
            checked={keepTextOnSwitch}
            onChange={onKeepTextChange}
            label="Keep text when switching stickers"
            description="Preserve your custom caption across characters"
          />
        </div>

        <hr className="border-[var(--glass-border-subtle)]" />

        {/* Typography & Color */}
        <div className="space-y-2 cozy:space-y-3">
          <h2 className="text-[11px] cozy:text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Typography &amp; Color
          </h2>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] cozy:grid-cols-1 gap-x-1.5 gap-y-2 cozy:gap-y-2.5 items-end">
            <SliderRow
              id="font-size-slider"
              label="Font size"
              value={fontSize}
              min={10}
              max={100}
              displayValue={`${fontSize}px`}
              onChange={onFontSizeChange}
            />

            {/* Non-interactive chain indicator showing auto-link between font size and line spacing */}
            <div
              id="line-spacing-link-hint"
              className="self-end cozy:self-stretch cursor-default select-none"
            >
              <div
                className="cozy:hidden h-[28px] flex items-center justify-center gap-0.5"
                title={
                  autoLineSpacing
                    ? "Auto-linked: line spacing scales with font size"
                    : "Custom line spacing (unlinked from font size)"
                }
              >
                {autoLineSpacing ? (
                  <>
                    <span
                      className="w-1.5 h-px opacity-60"
                      style={{ backgroundColor: "var(--accent-text)" }}
                      aria-hidden="true"
                    />
                    <Link2
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "var(--accent-text)" }}
                      aria-hidden="true"
                    />
                    <span
                      className="w-1.5 h-px opacity-60"
                      style={{ backgroundColor: "var(--accent-text)" }}
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      Auto-linked: line spacing scales with font size
                    </span>
                  </>
                ) : (
                  <>
                    <Unlink2
                      className="w-3.5 h-3.5 shrink-0 text-[var(--text-secondary)] opacity-45"
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      Custom line spacing (unlinked from font size)
                    </span>
                  </>
                )}
              </div>

              <div className="hidden cozy:flex items-center gap-2 -my-1">
                {autoLineSpacing ? (
                  <>
                    <Link2
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: "var(--accent-text)" }}
                      aria-hidden="true"
                    />
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: "var(--accent-text)" }}
                    >
                      Auto-linked — line spacing scales with font size
                    </span>
                    <span
                      className="flex-1 h-px bg-[var(--glass-border-subtle)]"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <>
                    <Unlink2
                      className="w-3.5 h-3.5 shrink-0 text-[var(--text-secondary)] opacity-65"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium text-[var(--text-secondary)] opacity-75">
                      Custom line spacing (unlinked)
                    </span>
                    <span
                      className="flex-1 border-t border-dashed border-[var(--glass-border-subtle)]"
                      aria-hidden="true"
                    />
                  </>
                )}
              </div>
            </div>

            <div className={isMultiline ? "transition-opacity duration-200 min-w-0" : "opacity-75 transition-opacity duration-200 min-w-0"}>
              <SliderRow
                id="line-spacing-slider"
                label={isMultiline ? "Line spacing" : "Line spacing (multiline)"}
                mobileLabel="Spacing"
                value={lineSpacing}
                min={18}
                max={140}
                displayValue={`${lineSpacing}px`}
                ariaDescribedBy="line-spacing-link-hint"
                onChange={onLineSpacingChange}
                quickAction={
                  !autoLineSpacing
                    ? {
                        label: "Auto",
                        icon: <Link2 className="w-3 h-3 shrink-0" aria-hidden="true" />,
                        title: "Re-link line spacing to font size",
                        onClick: onResetLineSpacingAuto,
                      }
                    : undefined
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-0 cozy:pt-1">
            <label
              htmlFor="text-color-picker"
              className="flex items-center gap-2 text-xs cozy:text-sm font-medium"
            >
              <Palette className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>Text color</span>
            </label>
            <div className="flex items-center gap-2">
              {isCustomColor && (
                <button
                  type="button"
                  onClick={() => onTextColorChange(officialColor)}
                  className="glass-control min-h-[32px] cozy:min-h-[34px] px-2 cozy:px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  title="Restore character's official color"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: officialColor }}
                  />
                  Official
                </button>
              )}
              <label
                htmlFor="text-color-picker"
                className="glass-control min-h-[32px] cozy:min-h-[36px] px-2 cozy:px-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <input
                  id="text-color-picker"
                  type="color"
                  value={textColor}
                  onChange={(e) => onTextColorChange(e.target.value)}
                  className="w-4 h-4 cozy:w-5 cozy:h-5 rounded-md border-0 bg-transparent p-0 cursor-pointer"
                />
                <span className="text-[11px] cozy:text-xs font-mono uppercase">{textColor}</span>
              </label>
            </div>
          </div>
        </div>

        <hr className="border-[var(--glass-border-subtle)]" />

        {/* Position & Transform */}
        <div className="space-y-2 cozy:space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] cozy:text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Position &amp; Transform
            </h2>
            <span className="hidden cozy:inline text-[11px] text-[var(--text-secondary)]">
              Tip: drag directly on sticker
            </span>
          </div>

          <SliderRow
            id="rotation-slider"
            label="Rotation"
            value={rotationDeg}
            min={-180}
            max={180}
            displayValue={`${rotationDeg}°`}
            onChange={onRotationChange}
            quickAction={
              rotationDeg !== 0
                ? { label: "0°", onClick: () => onRotationChange(0) }
                : undefined
            }
          />

          <div className="grid grid-cols-2 gap-x-3 cozy:gap-x-4 gap-y-1.5 cozy:gap-y-2">
            <SliderRow
              id="pos-x-slider"
              label="Horizontal (X)"
              mobileLabel="Pos X"
              value={x}
              min={0}
              max={CANVAS_WIDTH}
              displayValue={`${x}`}
              onChange={(nextX) => onPositionChange(nextX, y)}
            />
            <SliderRow
              id="pos-y-slider"
              label="Vertical (Y)"
              mobileLabel="Pos Y"
              value={y}
              min={0}
              max={CANVAS_HEIGHT}
              displayValue={`${y}`}
              onChange={(nextY) => onPositionChange(x, nextY)}
            />
          </div>

          <div className="space-y-1.5 cozy:space-y-2">
            <ToggleSwitch
              id="curved-text-switch"
              checked={curved}
              onChange={onCurvedChange}
              label="Curved text"
              description="Bend caption along a smooth arc"
            />

            {/* Smooth CSS Grid Accordion Reveal for Curve Strength */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                curved ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
              aria-hidden={!curved}
            >
              <div className="overflow-hidden">
                <div className="p-2.5 cozy:p-3 rounded-xl cozy:rounded-2xl bg-[var(--control-bg)] backdrop-blur-md border border-[var(--control-border)] shadow-[inset_0_1px_0_0_var(--glass-highlight)]">
                  <SliderRow
                    id="curve-strength-slider"
                    label="Curve strength"
                    value={curveStrength}
                    min={-100}
                    max={100}
                    displayValue={
                      curveStrength === 0
                        ? "Flat"
                        : curveStrength > 0
                          ? `Arch +${curveStrength}`
                          : `Smile ${curveStrength}`
                    }
                    onChange={onCurveStrengthChange}
                    quickAction={
                      curveStrength !== 45
                        ? { label: "Default", onClick: () => onCurveStrengthChange(45) }
                        : undefined
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Reset Action */}
        <div className="pt-0.5 cozy:pt-1 flex items-center justify-between gap-3">
          <div className="hidden cozy:flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
            <span>Theme adapts to character color</span>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            className="group glass-control w-full cozy:w-auto min-h-[38px] cozy:min-h-[42px] px-3 cozy:px-4 rounded-xl text-xs cozy:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-90" />
            <span>Reset to sticker defaults</span>
          </button>
        </div>
      </div>

      {/* Scroll affordance when controls extend below the viewport */}
      <div
        aria-hidden={!hasMoreBelow}
        className={`pointer-events-none sticky bottom-0 z-10 -mt-12 h-12 flex items-end justify-center pb-[max(0.4rem,env(safe-area-inset-bottom))] rounded-b-[20px] cozy:rounded-b-3xl transition-opacity duration-200 ${
          hasMoreBelow ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "linear-gradient(to top, var(--bg-base) 18%, color-mix(in srgb, var(--bg-base) 72%, transparent) 60%, transparent 100%)",
        }}
      >
        <button
          type="button"
          tabIndex={hasMoreBelow ? 0 : -1}
          onClick={handleScrollDown}
          className={`glass-control px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 text-[var(--text-primary)] cursor-pointer shadow-md ${
            hasMoreBelow ? "pointer-events-auto" : "pointer-events-none"
          }`}
          aria-label="Scroll down for more customization controls"
        >
          <span>More controls</span>
          <ChevronDown
            className="w-3.5 h-3.5 animate-scroll-nudge"
            style={{ color: "var(--accent-text)" }}
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}

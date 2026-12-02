import { useRef } from "react";
import { CornerDownLeft, Eraser, Palette, RotateCcw, Sparkles, Type } from "lucide-react";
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
  quickAction?: { label: string; onClick: () => void };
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
  quickAction,
}: SliderRowProps) {
  return (
    <div className="space-y-0.5 sm:space-y-1 min-w-0">
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <label htmlFor={id} className="text-xs sm:text-sm font-medium truncate">
          {mobileLabel ? (
            <>
              <span className="sm:hidden">{mobileLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </label>
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {quickAction && (
            <button
              type="button"
              onClick={quickAction.onClick}
              className="glass-control text-[11px] font-medium px-1.5 sm:px-2 py-0.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {quickAction.label}
            </button>
          )}
          <span className="glass-control text-[11px] sm:text-xs font-semibold tabular-nums px-1.5 sm:px-2 py-0.5 rounded-md min-w-[2.65rem] sm:min-w-[3.25rem] text-center">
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
    <div className="flex items-center justify-between gap-3 py-0.5 sm:py-1">
      <label htmlFor={id} className="cursor-pointer select-none min-w-0">
        <span className="block text-xs sm:text-sm font-medium">{label}</span>
        {description && (
          <span className="hidden sm:block text-[11px] text-[var(--text-secondary)]">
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
        className="relative inline-flex h-6 w-11 sm:h-7 sm:w-12 shrink-0 items-center rounded-full border transition-all duration-200 cursor-pointer"
        style={{
          backgroundColor: checked ? "var(--accent-solid)" : "var(--track-bg)",
          borderColor: checked ? "rgba(255, 255, 255, 0.28)" : "var(--track-border)",
          boxShadow: checked
            ? "0 4px 14px -2px rgba(var(--accent-rgb), 0.55), inset 0 1px 0 rgba(255,255,255,0.3)"
            : "inset 0 1px 2px rgba(0,0,0,0.16)",
        }}
      >
        <span
          className={`inline-block h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            checked ? "translate-x-5 sm:translate-x-6" : "translate-x-1"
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isCustomColor = textColor.toLowerCase() !== officialColor.toLowerCase();
  const lineCount = text.split(/\r?\n/).length;
  const isMultiline = lineCount > 1;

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
    <section aria-label="Sticker customization controls">
      <div className="glass-panel rounded-[20px] sm:rounded-3xl p-2.5 sm:p-6 space-y-3 sm:space-y-5">
        {/* Caption Input Section */}
        <div className="space-y-2 sm:space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="main-text-input"
              className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold"
            >
              <Type className="w-4 h-4" style={{ color: "var(--accent-text)" }} />
              <span>Sticker Text</span>
              {isMultiline && (
                <span
                  className="animate-sticker-pop text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums border"
                  style={{
                    backgroundColor: "rgba(var(--accent-rgb), 0.16)",
                    borderColor: "rgba(var(--accent-rgb), 0.35)",
                    color: "var(--accent-text)",
                  }}
                >
                  {lineCount} lines
                </span>
              )}
            </label>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleInsertNewLine}
                className="glass-control text-[11px] sm:text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg cursor-pointer whitespace-nowrap"
                title="Insert a new line"
              >
                <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />
                <span>New line</span>
              </button>
              {text.length > 0 && (
                <button
                  type="button"
                  onClick={() => onTextChange("")}
                  className="glass-control text-[11px] sm:text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg cursor-pointer whitespace-nowrap"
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
            className="w-full rounded-xl sm:rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 text-sm sm:text-base bg-[var(--control-bg)] backdrop-blur-md border border-[var(--control-border)] shadow-[inset_0_1px_0_0_var(--glass-highlight)] focus:outline-none focus:ring-2 transition-all resize-y min-h-[52px] sm:min-h-[68px]"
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
        <div className="space-y-2 sm:space-y-3">
          <h2 className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Typography &amp; Color
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-1 gap-x-3 gap-y-2 sm:gap-y-3">
            <SliderRow
              id="font-size-slider"
              label="Font size"
              value={fontSize}
              min={10}
              max={100}
              displayValue={`${fontSize}px`}
              onChange={onFontSizeChange}
            />

            <div className={isMultiline ? "transition-opacity duration-200 min-w-0" : "opacity-75 transition-opacity duration-200 min-w-0"}>
              <SliderRow
                id="line-spacing-slider"
                label={isMultiline ? "Line spacing" : "Line spacing (multiline)"}
                mobileLabel="Spacing"
                value={lineSpacing}
                min={18}
                max={140}
                displayValue={`${lineSpacing}px`}
                onChange={onLineSpacingChange}
                quickAction={
                  !autoLineSpacing
                    ? { label: "Auto", onClick: onResetLineSpacingAuto }
                    : undefined
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-0 sm:pt-1">
            <label
              htmlFor="text-color-picker"
              className="flex items-center gap-2 text-xs sm:text-sm font-medium"
            >
              <Palette className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>Text color</span>
            </label>
            <div className="flex items-center gap-2">
              {isCustomColor && (
                <button
                  type="button"
                  onClick={() => onTextColorChange(officialColor)}
                  className="glass-control min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer"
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
                className="glass-control min-h-[32px] sm:min-h-[36px] px-2 sm:px-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <input
                  id="text-color-picker"
                  type="color"
                  value={textColor}
                  onChange={(e) => onTextColorChange(e.target.value)}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-md border-0 bg-transparent p-0 cursor-pointer"
                />
                <span className="text-[11px] sm:text-xs font-mono uppercase">{textColor}</span>
              </label>
            </div>
          </div>
        </div>

        <hr className="border-[var(--glass-border-subtle)]" />

        {/* Position & Transform */}
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Position &amp; Transform
            </h2>
            <span className="hidden sm:inline text-[11px] text-[var(--text-secondary)]">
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

          <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-1.5 sm:gap-y-2">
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

          <div className="space-y-1.5 sm:space-y-2">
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
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[var(--control-bg)] backdrop-blur-md border border-[var(--control-border)] shadow-[inset_0_1px_0_0_var(--glass-highlight)]">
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
        <div className="pt-0.5 sm:pt-1 flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--accent-text)" }} />
            <span>Theme adapts to character color</span>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            className="group glass-control w-full sm:w-auto min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-90" />
            <span>Reset to sticker defaults</span>
          </button>
        </div>
      </div>
    </section>
  );
}

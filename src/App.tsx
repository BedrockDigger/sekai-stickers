import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorControls } from "./components/EditorControls";
import { Header } from "./components/Header";
import { StickerBrowser } from "./components/StickerBrowser";
import { StickerStage } from "./components/StickerStage";
import { ToastContainer } from "./components/Toast";
import { DEFAULT_CHARACTER_INDEX, STICKERS } from "./data/units";
import { useCanvasFonts } from "./hooks/useCanvasFonts";
import { useThemeMode } from "./hooks/useThemeMode";
import {
  defaultLineSpacing,
  defaultRotationDegrees,
  exportStickerBlob,
} from "./lib/canvasRenderer";
import { buildThemeTokens } from "./lib/color";
import type { ExportScale, ToastMessage } from "./types/sticker";

const CreditsModal = lazy(() => import("./components/CreditsModal"));

export default function App() {
  const { themeMode, themePreference, toggleThemeMode } = useThemeMode();
  const fontsReady = useCanvasFonts();

  const initialSticker = STICKERS[DEFAULT_CHARACTER_INDEX];

  const [characterIndex, setCharacterIndex] = useState<number>(DEFAULT_CHARACTER_INDEX);
  const [text, setText] = useState<string>(initialSticker.defaultText.text);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: initialSticker.defaultText.x,
    y: initialSticker.defaultText.y,
  });
  const [fontSize, setFontSize] = useState<number>(initialSticker.defaultText.s);
  const [lineSpacing, setLineSpacing] = useState<number>(() =>
    defaultLineSpacing(initialSticker.defaultText.s)
  );
  const [autoLineSpacing, setAutoLineSpacing] = useState<boolean>(true);
  const [rotationDeg, setRotationDeg] = useState<number>(() =>
    defaultRotationDegrees(initialSticker.defaultText.r)
  );
  const [curved, setCurved] = useState<boolean>(false);
  const [curveStrength, setCurveStrength] = useState<number>(45);
  const [textColor, setTextColor] = useState<string>(initialSticker.color);
  const [keepTextOnSwitch, setKeepTextOnSwitch] = useState<boolean>(false);
  const [exportScale, setExportScale] = useState<ExportScale>(1);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageLoading, setImageLoading] = useState<boolean>(true);
  const [imageError, setImageError] = useState<boolean>(false);
  const [retryCount, setRetryCount] = useState<number>(0);

  const [browserOpen, setBrowserOpen] = useState<boolean>(false);
  const [creditsOpen, setCreditsOpen] = useState<boolean>(false);
  const [copiedRecently, setCopiedRecently] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef<number>(1);
  const copyTimerRef = useRef<number | null>(null);

  const activeSticker = STICKERS[characterIndex] ?? STICKERS[0];

  const pushToast = useCallback((type: ToastMessage["type"], message: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  // Load sticker artwork cleanly with cancellation on fast switches
  useEffect(() => {
    let active = true;
    setImageLoading(true);
    setImageError(false);

    const img = new Image();
    img.src = `/img/${activeSticker.img}`;
    img.onload = () => {
      if (!active) return;
      setImage(img);
      setImageLoading(false);
      setImageError(false);
    };
    img.onerror = () => {
      if (!active) return;
      setImage(null);
      setImageLoading(false);
      setImageError(true);
    };

    return () => {
      active = false;
    };
  }, [activeSticker.img, retryCount]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const applyStickerDefaults = useCallback(
    (index: number, preserveText: boolean) => {
      const next = STICKERS[index];
      if (!next) return;
      setCharacterIndex(index);
      if (!preserveText) {
        setText(next.defaultText.text);
      }
      setPosition({ x: next.defaultText.x, y: next.defaultText.y });
      setFontSize(next.defaultText.s);
      setLineSpacing(defaultLineSpacing(next.defaultText.s));
      setAutoLineSpacing(true);
      setRotationDeg(defaultRotationDegrees(next.defaultText.r));
      setTextColor(next.color);
    },
    []
  );

  const handleSelectSticker = useCallback(
    (index: number) => {
      applyStickerDefaults(index, keepTextOnSwitch);
    },
    [applyStickerDefaults, keepTextOnSwitch]
  );

  const handleRandomSticker = useCallback(() => {
    if (STICKERS.length <= 1) return;
    let next = characterIndex;
    while (next === characterIndex) {
      next = Math.floor(Math.random() * STICKERS.length);
    }
    applyStickerDefaults(next, keepTextOnSwitch);
  }, [characterIndex, applyStickerDefaults, keepTextOnSwitch]);

  const handleResetDefaults = useCallback(() => {
    applyStickerDefaults(characterIndex, false);
    setCurved(false);
    setCurveStrength(45);
    pushToast("success", "Reset to sticker defaults");
  }, [applyStickerDefaults, characterIndex, pushToast]);

  const handlePositionChange = useCallback((x: number, y: number) => {
    setPosition({ x, y });
  }, []);

  const handleFontSizeChange = useCallback(
    (nextSize: number) => {
      setFontSize(nextSize);
      if (autoLineSpacing) {
        setLineSpacing(defaultLineSpacing(nextSize));
      }
    },
    [autoLineSpacing]
  );

  const handleLineSpacingChange = useCallback((nextSpacing: number) => {
    setAutoLineSpacing(false);
    setLineSpacing(nextSpacing);
  }, []);

  const handleResetLineSpacingAuto = useCallback(() => {
    setAutoLineSpacing(true);
    setLineSpacing(defaultLineSpacing(fontSize));
  }, [fontSize]);

  const renderOptions = useMemo(
    () => ({
      image,
      text,
      x: position.x,
      y: position.y,
      rotationDeg,
      fontSize,
      lineSpacing,
      curved,
      curveStrength,
      textColor,
      fontsReady,
    }),
    [
      image,
      text,
      position.x,
      position.y,
      rotationDeg,
      fontSize,
      lineSpacing,
      curved,
      curveStrength,
      textColor,
      fontsReady,
    ]
  );

  const handleDownload = useCallback(async () => {
    try {
      const blob = await exportStickerBlob(renderOptions, exportScale);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = activeSticker.name.replace(/\s+/g, "_");
      link.download = `${safeName}_sekai_sticker${exportScale === 2 ? "_2x" : ""}.png`;
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      pushToast(
        "success",
        `Downloaded ${exportScale === 2 ? "2× HD" : "1×"} PNG`
      );
    } catch {
      pushToast("error", "Failed to export sticker image");
    }
  }, [renderOptions, exportScale, activeSticker.name, pushToast]);

  const handleCopy = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== "function" ||
      typeof window.ClipboardItem === "undefined"
    ) {
      pushToast("error", "Clipboard image copy is not supported in this browser");
      return;
    }

    try {
      const blobPromise = exportStickerBlob(renderOptions, exportScale);
      await navigator.clipboard.write([
        new window.ClipboardItem({
          "image/png": blobPromise,
        }),
      ]);
      setCopiedRecently(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedRecently(false), 1800);
      pushToast("success", "Copied sticker PNG to clipboard");
    } catch {
      pushToast("error", "Could not copy to clipboard — try Download instead");
    }
  }, [renderOptions, exportScale, pushToast]);

  const themeTokens = useMemo(
    () => buildThemeTokens(activeSticker.color, themeMode),
    [activeSticker.color, themeMode]
  );

  return (
    <div
      style={themeTokens as React.CSSProperties}
      className="relative min-h-dvh flex flex-col overflow-x-clip transition-colors duration-300"
    >
      {/* Dynamic Ambient Character Aurora & Studio Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-studio-grid"
      >
        <div
          className="animate-aurora-1 absolute -top-36 left-[12%] w-[44rem] h-[44rem] rounded-full blur-[110px] opacity-35 dark:opacity-28 transition-colors duration-700"
          style={{ backgroundColor: activeSticker.color }}
        />
        <div
          className="animate-aurora-2 absolute -bottom-44 right-[10%] w-[40rem] h-[40rem] rounded-full blur-[120px] opacity-30 dark:opacity-24 transition-colors duration-700"
          style={{ backgroundColor: "var(--accent-solid)" }}
        />
        <div
          className="animate-aurora-3 absolute top-1/3 left-1/2 -translate-x-1/2 w-[28rem] h-[28rem] rounded-full blur-[120px] opacity-20 dark:opacity-15 transition-colors duration-700"
          style={{ backgroundColor: activeSticker.color }}
        />
      </div>

      <Header
        sticker={activeSticker}
        themeMode={themeMode}
        themePreference={themePreference}
        onToggleTheme={toggleThemeMode}
        onOpenCredits={() => setCreditsOpen(true)}
      />

      <main className="studio-main flex-1 w-full max-w-6xl mx-auto studio-safe-x py-4 sm:py-6">
        <div className="studio-grid flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-6 lg:items-start">
          <div
            className="studio-stage-col animate-glass-enter sticky top-0 z-20 -mx-3 px-3 sm:-mx-6 sm:px-6 pt-2 pb-1 bg-[var(--bg-base)] lg:bg-transparent lg:mx-0 lg:px-0 lg:pt-0 lg:pb-0 lg:top-6 lg:col-span-5"
            style={{ animationDelay: "60ms" }}
          >
            <StickerStage
              sticker={activeSticker}
              image={image}
              imageLoading={imageLoading}
              imageError={imageError}
              onRetryImage={() => setRetryCount((c) => c + 1)}
              renderOptions={renderOptions}
              exportScale={exportScale}
              onExportScaleChange={setExportScale}
              onPositionChange={handlePositionChange}
              onOpenBrowser={() => setBrowserOpen(true)}
              onRandomSticker={handleRandomSticker}
              onCopy={handleCopy}
              onDownload={handleDownload}
              copiedRecently={copiedRecently}
            />
          </div>

          <div
            className="animate-glass-enter lg:col-span-7"
            style={{ animationDelay: "120ms" }}
          >
            <EditorControls
              text={text}
              onTextChange={setText}
              keepTextOnSwitch={keepTextOnSwitch}
              onKeepTextChange={setKeepTextOnSwitch}
              fontSize={fontSize}
              onFontSizeChange={handleFontSizeChange}
              lineSpacing={lineSpacing}
              autoLineSpacing={autoLineSpacing}
              onLineSpacingChange={handleLineSpacingChange}
              onResetLineSpacingAuto={handleResetLineSpacingAuto}
              textColor={textColor}
              officialColor={activeSticker.color}
              onTextColorChange={setTextColor}
              rotationDeg={rotationDeg}
              onRotationChange={setRotationDeg}
              x={position.x}
              y={position.y}
              onPositionChange={handlePositionChange}
              curved={curved}
              onCurvedChange={setCurved}
              curveStrength={curveStrength}
              onCurveStrengthChange={setCurveStrength}
              onResetDefaults={handleResetDefaults}
            />
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-5 pt-2 text-center text-xs text-[var(--text-secondary)]">
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
          <span>Created by</span>
          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            className="font-medium hover:underline cursor-pointer"
            style={{ color: "var(--accent-text)" }}
          >
            Ayaka and others
          </button>
          <span>·</span>
          <span>maintained by</span>
          <a
            href="https://github.com/BedrockDigger"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            @BedrockDigger
          </a>
          <span>
            (
            <a
              href="https://erica.moe/@er1kaceae"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:underline"
              style={{ color: "var(--accent-text)" }}
            >
              @er1kaceae@erica.moe
            </a>
            )
          </span>
          <span>·</span>
          <a
            href="/bot-tos.html"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Bot ToS
          </a>
          <span>·</span>
          <a
            href="/bot-privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Bot Privacy
          </a>
        </p>
      </footer>

      <StickerBrowser
        open={browserOpen}
        selectedIndex={characterIndex}
        onSelect={handleSelectSticker}
        onClose={() => setBrowserOpen(false)}
      />

      <Suspense fallback={null}>
        <CreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} />
      </Suspense>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

import { useEffect, useState } from "react";

export function useCanvasFonts(): boolean {
  const [fontsReady, setFontsReady] = useState<boolean>(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return true;
    return document.fonts.check('32px "YurukaStd"');
  });

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) {
      setFontsReady(true);
      return;
    }

    let active = true;

    const loadFonts = async () => {
      try {
        await Promise.allSettled([
          document.fonts.load('38px "YurukaStd"'),
          document.fonts.load('38px "SSFangTangTi"'),
          document.fonts.ready,
        ]);
      } finally {
        if (active) {
          setFontsReady(true);
        }
      }
    };

    loadFonts();

    const safetyTimer = window.setTimeout(() => {
      if (active) setFontsReady(true);
    }, 3000);

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return fontsReady;
}

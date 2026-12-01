import type { ExportScale } from "../types/sticker";

export const CANVAS_WIDTH = 296;
export const CANVAS_HEIGHT = 256;

export interface RenderOptions {
  image: HTMLImageElement | null;
  text: string;
  x: number;
  y: number;
  rotationDeg: number;
  fontSize: number;
  lineSpacing: number;
  curved: boolean;
  curveStrength: number;
  textColor: string;
  fontsReady: boolean;
}

export function defaultRotationDegrees(rawR: number): number {
  return Math.round((rawR / 10) * (180 / Math.PI));
}

export function defaultLineSpacing(fontSize: number): number {
  return Math.max(18, Math.min(140, Math.round(fontSize * 1.15)));
}

function drawCurvedLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  yOffset: number,
  fontSize: number,
  curveStrength: number
): void {
  const chars = Array.from(line);
  if (chars.length === 0) return;

  const norm = Math.min(100, Math.max(1, Math.abs(curveStrength))) / 100;
  const radius = Math.max(fontSize * 1.5, fontSize * (9.5 - norm * 7.6));

  const widths = chars.map((ch) => Math.max(ctx.measureText(ch).width, fontSize * 0.25));
  const totalWidth = widths.reduce((sum, w) => sum + w, 0);
  const totalAngle = totalWidth / radius;
  const upwardArch = curveStrength >= 0;

  ctx.save();
  if (upwardArch) {
    ctx.translate(0, yOffset + radius);
    let angle = -totalAngle / 2;
    for (let i = 0; i < chars.length; i++) {
      const charAngle = widths[i] / radius;
      const midAngle = angle + charAngle / 2;
      ctx.save();
      ctx.rotate(midAngle);
      ctx.translate(0, -radius);
      ctx.strokeText(chars[i], 0, 0);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      angle += charAngle;
    }
  } else {
    ctx.translate(0, yOffset - radius);
    let angle = totalAngle / 2;
    for (let i = 0; i < chars.length; i++) {
      const charAngle = widths[i] / radius;
      const midAngle = angle - charAngle / 2;
      ctx.save();
      ctx.rotate(midAngle);
      ctx.translate(0, radius);
      ctx.strokeText(chars[i], 0, 0);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      angle -= charAngle;
    }
  }
  ctx.restore();
}

export function renderSticker(
  ctx: CanvasRenderingContext2D,
  opts: RenderOptions,
  scale = 1
): void {
  const targetWidth = Math.round(CANVAS_WIDTH * scale);
  const targetHeight = Math.round(CANVAS_HEIGHT * scale);
  if (ctx.canvas.width !== targetWidth) ctx.canvas.width = targetWidth;
  if (ctx.canvas.height !== targetHeight) ctx.canvas.height = targetHeight;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (opts.image) {
    const img = opts.image;
    const hRatio = CANVAS_WIDTH / img.width;
    const vRatio = CANVAS_HEIGHT / img.height;
    const ratio = Math.min(hRatio, vRatio);
    const shiftX = (CANVAS_WIDTH - img.width * ratio) / 2;
    const shiftY = (CANVAS_HEIGHT - img.height * ratio) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      0,
      0,
      img.width,
      img.height,
      shiftX,
      shiftY,
      img.width * ratio,
      img.height * ratio
    );
  }

  if (opts.image && opts.fontsReady && opts.text.length > 0) {
    ctx.font = `${opts.fontSize}px "YurukaStd", "SSFangTangTi", sans-serif`;
    ctx.lineWidth = 9;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = opts.textColor;

    ctx.save();
    ctx.translate(opts.x, opts.y);
    ctx.rotate((opts.rotationDeg * Math.PI) / 180);

    const lines = opts.text.split(/\r?\n/);
    if (opts.curved && opts.curveStrength !== 0) {
      for (let i = 0; i < lines.length; i++) {
        drawCurvedLine(
          ctx,
          lines[i],
          i * opts.lineSpacing,
          opts.fontSize,
          opts.curveStrength
        );
      }
    } else {
      for (let i = 0; i < lines.length; i++) {
        const yPos = i * opts.lineSpacing;
        ctx.strokeText(lines[i], 0, yPos);
        ctx.fillText(lines[i], 0, yPos);
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

export async function exportStickerBlob(
  opts: RenderOptions,
  scale: ExportScale
): Promise<Blob> {
  const offscreen = document.createElement("canvas");
  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context");
  }

  renderSticker(ctx, opts, scale);

  return new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Failed to encode PNG sticker"));
      }
    }, "image/png");
  });
}

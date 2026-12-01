import { describe, expect, it, vi } from "vitest";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  defaultLineSpacing,
  defaultRotationDegrees,
  renderSticker,
  type RenderOptions,
} from "../canvasRenderer";

function createMockContext() {
  const ops: Array<{ op: string; args: unknown[] }> = [];
  let translateY = 0;

  const ctx = {
    canvas: { width: CANVAS_WIDTH, height: CANVAS_HEIGHT },
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low",
    font: "",
    lineWidth: 1,
    lineJoin: "miter",
    miterLimit: 10,
    textAlign: "start",
    textBaseline: "alphabetic",
    strokeStyle: "#000",
    fillStyle: "#000",
    save: vi.fn(() => {
      ops.push({ op: "save", args: [] });
    }),
    restore: vi.fn(() => {
      ops.push({ op: "restore", args: [] });
    }),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    translate: vi.fn((x: number, y: number) => {
      translateY += y;
      ops.push({ op: "translate", args: [x, y, translateY] });
    }),
    rotate: vi.fn((angle: number) => {
      ops.push({ op: "rotate", args: [angle] });
    }),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    strokeText: vi.fn((text: string, x: number, y: number) => {
      ops.push({ op: "strokeText", args: [text, x, y] });
    }),
    fillText: vi.fn((text: string, x: number, y: number) => {
      ops.push({ op: "fillText", args: [text, x, y] });
    }),
  };

  return { ctx: ctx as unknown as CanvasRenderingContext2D, ops };
}

function makeRenderOptions(overrides: Partial<RenderOptions> = {}): RenderOptions {
  return {
    image: { width: 296, height: 256 } as HTMLImageElement,
    text: "Wonderhoy!",
    x: 148,
    y: 70,
    rotationDeg: 0,
    fontSize: 40,
    lineSpacing: 46,
    curved: false,
    curveStrength: 45,
    textColor: "#FF66BB",
    fontsReady: true,
    ...overrides,
  };
}

describe("canvasRenderer helpers", () => {
  it("computes defaultLineSpacing clamped between 18 and 140 at 1.15x fontSize", () => {
    expect(defaultLineSpacing(10)).toBe(18);
    expect(defaultLineSpacing(40)).toBe(46);
    expect(defaultLineSpacing(100)).toBe(115);
    expect(defaultLineSpacing(130)).toBe(140);
  });

  it("converts raw rotation values into rounded degrees", () => {
    expect(defaultRotationDegrees(0)).toBe(0);
    expect(defaultRotationDegrees(-2)).toBe(-11);
  });
});

describe("renderSticker multiline rendering", () => {
  it("renders single-line text once at y = 0", () => {
    const { ctx } = createMockContext();
    renderSticker(ctx, makeRenderOptions({ text: "hello" }));

    expect(ctx.fillText).toHaveBeenCalledTimes(1);
    expect(ctx.fillText).toHaveBeenCalledWith("hello", 0, 0);
  });

  it("renders LF multiline text as distinct non-overlapping lines spaced by lineSpacing", () => {
    const { ctx } = createMockContext();
    renderSticker(
      ctx,
      makeRenderOptions({
        text: "helllooo\nmiku",
        lineSpacing: 52,
      })
    );

    expect(ctx.strokeText).toHaveBeenCalledTimes(2);
    expect(ctx.fillText).toHaveBeenCalledTimes(2);
    expect(ctx.fillText).toHaveBeenNthCalledWith(1, "helllooo", 0, 0);
    expect(ctx.fillText).toHaveBeenNthCalledWith(2, "miku", 0, 52);
  });

  it("strips CRLF line endings cleanly", () => {
    const { ctx } = createMockContext();
    renderSticker(
      ctx,
      makeRenderOptions({
        text: "line1\r\nline2",
        lineSpacing: 44,
      })
    );

    expect(ctx.fillText).toHaveBeenNthCalledWith(1, "line1", 0, 0);
    expect(ctx.fillText).toHaveBeenNthCalledWith(2, "line2", 0, 44);
  });

  it("renders curved multiline text by offsetting each line by i * lineSpacing", () => {
    const { ctx, ops } = createMockContext();
    renderSticker(
      ctx,
      makeRenderOptions({
        text: "ab\ncd",
        lineSpacing: 50,
        fontSize: 40,
        curved: true,
        curveStrength: 45,
      })
    );

    const fillCalls = ops.filter((entry) => entry.op === "fillText").map((e) => e.args[0]);
    expect(fillCalls).toEqual(["a", "b", "c", "d"]);

    const arcCenters = ops
      .filter((entry) => entry.op === "translate" && entry.args[0] === 0 && (entry.args[1] as number) > 100)
      .map((entry) => entry.args[1] as number);
    expect(arcCenters).toHaveLength(2);
    expect(arcCenters[1] - arcCenters[0]).toBe(50);
  });
});

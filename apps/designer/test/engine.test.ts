import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initializeCanvas, writePsdBuffer } from "ag-psd";
import {
  ADJUSTMENT_FRAGMENT_SHADER,
  COMPOSITE_LAYER_FRAGMENT_SHADER,
  DISPLAY_FRAGMENT_SHADER,
  FILTER_FRAGMENT_SHADER,
  LAYER_QUAD_VERTEX_SHADER,
  VERTEX_SHADER_SOURCE,
} from "../src/engine/shaders.ts";
import {
  applyContentAwareFill,
  applySpotHeal,
  computeMagicWandSelection,
  stampBrushDab,
  stampCloneDab,
  type PixelSurface,
} from "../src/engine/pixelOps.ts";
import { importPsdBuffer } from "../src/engine/psdCodec.ts";
import {
  NATIVE_CANVAS2D_BLEND_MODES,
  blendImageBuffers2D,
  hexToRgba01,
} from "../src/engine/webglCompositor.ts";
import type { BlendMode, BrushSettings } from "../src/types/document.ts";

// Minimal in-memory 2D surface mock for Node testing of pixel kernels
function makeMemorySurface(width: number, height: number, fillRgba: [number, number, number, number]): PixelSurface {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    buf[i * 4] = fillRgba[0];
    buf[i * 4 + 1] = fillRgba[1];
    buf[i * 4 + 2] = fillRgba[2];
    buf[i * 4 + 3] = fillRgba[3];
  }
  const ctx = {
    getImageData: (x: number, y: number, w: number, h: number) => {
      const out = new Uint8ClampedArray(w * h * 4);
      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const si = ((y + py) * width + (x + px)) * 4;
          const di = (py * w + px) * 4;
          out[di] = buf[si]!;
          out[di + 1] = buf[si + 1]!;
          out[di + 2] = buf[si + 2]!;
          out[di + 3] = buf[si + 3]!;
        }
      }
      return { data: out, width: w, height: h };
    },
    putImageData: (img: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) => {
      for (let py = 0; py < img.height; py++) {
        for (let px = 0; px < img.width; px++) {
          const si = (py * img.width + px) * 4;
          const di = ((y + py) * width + (x + px)) * 4;
          buf[di] = img.data[si]!;
          buf[di + 1] = img.data[si + 1]!;
          buf[di + 2] = img.data[si + 2]!;
          buf[di + 3] = img.data[si + 3]!;
        }
      }
    },
    createImageData: (w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
      width: w,
      height: h,
    }),
  } as unknown as CanvasRenderingContext2D;
  return {
    canvas: {
      width,
      height,
      getContext: () => ctx,
      toDataURL: () => "data:image/png;base64,iVBORw0KGgo=",
    } as unknown as HTMLCanvasElement,
    ctx,
    width,
    height,
  };
}

describe("shaders & color math", () => {
  it("exports valid GLSL ES 3.00 shaders for all pipeline stages", () => {
    for (const src of [
      VERTEX_SHADER_SOURCE,
      LAYER_QUAD_VERTEX_SHADER,
      COMPOSITE_LAYER_FRAGMENT_SHADER,
      ADJUSTMENT_FRAGMENT_SHADER,
      FILTER_FRAGMENT_SHADER,
      DISPLAY_FRAGMENT_SHADER,
    ]) {
      assert.ok(src.trim().startsWith("#version 300 es"));
      assert.ok(src.includes("void main()"));
    }
    assert.ok(COMPOSITE_LAYER_FRAGMENT_SHADER.includes("mode == 22"));
    assert.ok(ADJUSTMENT_FRAGMENT_SHADER.includes("u_kind == 7"));
    assert.ok(FILTER_FRAGMENT_SHADER.includes("u_kind == 6"));
  });

  it("parses hex colors accurately", () => {
    assert.deepEqual(hexToRgba01("#ff0000"), [1, 0, 0, 1]);
    assert.deepEqual(hexToRgba01("#0f0", 0.5), [0, 1, 0, 0.5]);
    assert.deepEqual(hexToRgba01("transparent"), [0, 0, 0, 0]);
  });

  it("supports all 23 blend modes in Canvas2D fallback", () => {
    const allModes: ReadonlyArray<BlendMode> = [
      "normal", "darken", "multiply", "color-burn", "linear-burn",
      "lighten", "screen", "color-dodge", "linear-dodge",
      "overlay", "soft-light", "hard-light", "vivid-light", "linear-light", "pin-light",
      "difference", "exclusion", "subtract", "divide",
      "hue", "saturation", "color", "luminosity",
    ];
    const softwareModes: ReadonlyArray<BlendMode> = [
      "linear-burn", "linear-dodge", "vivid-light", "linear-light", "pin-light", "subtract", "divide",
    ];
    for (const mode of allModes) {
      assert.ok(
        NATIVE_CANVAS2D_BLEND_MODES[mode] || softwareModes.includes(mode),
        `missing Canvas2D blend mode handler for ${mode}`,
      );
    }

    // linear-burn: max(b + s - 1, 0) -> 0.5 + 0.25 - 1 = 0, 0.8 + 0.7 - 1 = 0.5
    const dst = new Uint8ClampedArray([128, 204, 255, 255]);
    const src = new Uint8ClampedArray([64, 179, 128, 255]);
    blendImageBuffers2D(dst, src, "linear-burn", 1);
    assert.equal(dst[0], 0);
    assert.ok(Math.abs(dst[1]! - 128) <= 1, `expected ~128, got ${dst[1]}`);
    assert.ok(Math.abs(dst[2]! - 128) <= 1, `expected ~128, got ${dst[2]}`);
    assert.equal(dst[3], 255);

    // linear-dodge: min(b + s, 1) -> 0.5 + 0.75 = 1.0
    const dst2 = new Uint8ClampedArray([128, 50, 0, 255]);
    const src2 = new Uint8ClampedArray([191, 100, 128, 255]);
    blendImageBuffers2D(dst2, src2, "linear-dodge", 1);
    assert.equal(dst2[0], 255);
    assert.equal(dst2[1], 150);
    assert.equal(dst2[2], 128);

    // subtract: max(b - s, 0)
    const dst3 = new Uint8ClampedArray([200, 50, 100, 255]);
    const src3 = new Uint8ClampedArray([80, 100, 100, 255]);
    blendImageBuffers2D(dst3, src3, "subtract", 1);
    assert.equal(dst3[0], 120);
    assert.equal(dst3[1], 0);
    assert.equal(dst3[2], 0);

    // opacity interpolation
    const dst4 = new Uint8ClampedArray([200, 200, 200, 255]);
    const src4 = new Uint8ClampedArray([100, 100, 100, 255]);
    blendImageBuffers2D(dst4, src4, "subtract", 0.5);
    assert.ok(Math.abs(dst4[0]! - 150) <= 1, `expected ~150, got ${dst4[0]}`);
  });
});

describe("pixel kernels (brush, erase, clone, spot-heal, content-aware fill, magic wand)", () => {
  const brush: BrushSettings = {
    preset: "airbrush",
    size: 10,
    hardness: 0.8,
    opacity: 1,
    smoothing: 0,
    color: "#ff0000",
    secondaryColor: "#000000",
  };

  it("paints and erases pixels with stampBrushDab", () => {
    const surface = makeMemorySurface(32, 32, [0, 0, 0, 0]);
    stampBrushDab(surface, 16, 16, brush, "paint");
    const center = surface.ctx.getImageData(16, 16, 1, 1).data;
    assert.equal(center[0], 255);
    assert.equal(center[3], 255);

    stampBrushDab(surface, 16, 16, brush, "erase");
    const erased = surface.ctx.getImageData(16, 16, 1, 1).data;
    assert.equal(erased[3], 0);
  });

  it("clones pixels with stampCloneDab", () => {
    // Provide global ImageData shim for Node test
    if (typeof globalThis.ImageData === "undefined") {
      (globalThis as any).ImageData = class {
        data: Uint8ClampedArray;
        width: number;
        height: number;
        constructor(data: Uint8ClampedArray, w: number, h: number) {
          this.data = data;
          this.width = w;
          this.height = h;
        }
      };
    }
    const surface = makeMemorySurface(32, 32, [0, 0, 255, 255]);
    stampBrushDab(surface, 8, 16, brush, "paint"); // red spot at x=8
    stampCloneDab(surface, 24, 16, -16, 0, brush); // clone from x=8 to x=24
    const cloned = surface.ctx.getImageData(24, 16, 1, 1).data;
    assert.ok(cloned[0]! > 200, "expected cloned pixel to be red");
  });

  it("heals a dark blemish on a bright background with applySpotHeal", () => {
    const surface = makeMemorySurface(32, 32, [220, 220, 220, 255]);
    // Put a dark blemish at center (16, 16)
    surface.ctx.putImageData(
      { data: new Uint8ClampedArray([10, 10, 10, 255]), width: 1, height: 1 } as any,
      16,
      16,
    );
    applySpotHeal(surface, 16, 16, 4);
    const healed = surface.ctx.getImageData(16, 16, 1, 1).data;
    assert.ok(healed[0]! > 180, `expected blemish healed near 220, got ${healed[0]}`);
  });

  it("fills a selected hole smoothly with applyContentAwareFill", () => {
    const surface = makeMemorySurface(32, 32, [100, 180, 240, 255]);
    // Zero out a 6x6 region in the middle
    const blank = new Uint8ClampedArray(6 * 6 * 4);
    surface.ctx.putImageData({ data: blank, width: 6, height: 6 } as any, 13, 13);
    applyContentAwareFill(surface, {
      kind: "rect",
      bounds: { x: 13, y: 13, width: 6, height: 6 },
      feather: 0,
    });
    const filled = surface.ctx.getImageData(16, 16, 1, 1).data;
    assert.ok(filled[2]! > 180, `expected filled center blue channel > 180, got ${filled[2]}`);
  });

  it("selects contiguous color region with computeMagicWandSelection", () => {
    const surface = makeMemorySurface(20, 20, [0, 0, 0, 255]);
    // Paint a 5x5 white square at (4, 4)
    const white = new Uint8ClampedArray(5 * 5 * 4).fill(255);
    surface.ctx.putImageData({ data: white, width: 5, height: 5 } as any, 4, 4);
    const sel = computeMagicWandSelection(surface, 5, 5, 20);
    assert.ok(sel);
    assert.equal(sel.bounds.x, 4);
    assert.equal(sel.bounds.y, 4);
    assert.equal(sel.bounds.width, 5);
    assert.equal(sel.bounds.height, 5);
  });
});

describe("PSD codec (ag-psd)", () => {
  it("imports multi-layer PSD with folders, blend modes, opacity, and text", () => {
    initializeCanvas((w, h) => makeMemorySurface(w, h, [0, 0, 0, 0]).canvas);
    const buf = writePsdBuffer({
      width: 640,
      height: 480,
      children: [
        {
          name: "UI Group",
          opened: true,
          opacity: 0.8,
          children: [
            {
              name: "Headline",
              left: 20,
              top: 30,
              right: 300,
              bottom: 100,
              blendMode: "screen",
              opacity: 0.9,
              text: { text: "Hello PSD" },
            },
          ],
        },
        {
          name: "Hidden Layer",
          hidden: true,
          left: 0,
          top: 0,
          right: 100,
          bottom: 100,
          blendMode: "multiply",
          opacity: 0.5,
        },
      ],
    });

    const arrayBuf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const doc = importPsdBuffer(arrayBuf, "Mockup.psd");
    assert.equal(doc.title, "Mockup");
    assert.equal(doc.width, 640);
    assert.equal(doc.height, 480);
    assert.equal(doc.layers.length, 3);
    assert.equal(doc.layers[0]?.kind, "group");
    assert.equal(doc.layers[1]?.kind, "text");
    assert.equal(doc.layers[1]?.blendMode, "screen");
    assert.equal(doc.layers[1]?.text?.text, "Hello PSD");
    assert.equal(doc.layers[2]?.visible, false);
    assert.equal(doc.layers[2]?.blendMode, "multiply");
  });
});

import type { BrushSettings, SelectionState } from "../types/document.ts";
import { hexToRgba01 } from "./webglCompositor.ts";

export interface PixelSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
}

export async function loadSurfaceFromDataUrl(
  dataUrl: string | undefined,
  width: number,
  height: number,
): Promise<PixelSurface> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  if (dataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = dataUrl;
    });
  }
  return { canvas, ctx, width: canvas.width, height: canvas.height };
}

export function createMaskDataUrl(width: number, height: number, fillWhite = true): string {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = fillWhite ? "#ffffff" : "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

function isPointInSelection(
  x: number,
  y: number,
  selection: SelectionState | null,
): boolean {
  if (!selection) return true;
  const b = selection.bounds;
  if (x < b.x || y < b.y || x > b.x + b.width || y > b.y + b.height) return false;
  if (selection.kind === "ellipse") {
    const rx = Math.max(1, b.width / 2);
    const ry = Math.max(1, b.height / 2);
    const nx = (x - (b.x + rx)) / rx;
    const ny = (y - (b.y + ry)) / ry;
    return nx * nx + ny * ny <= 1;
  }
  return true;
}

/**
 * Portable brush dab kernel inspired by Compositor's BrushPixels.c.
 * Supports Airbrush (radial hardness falloff), Pen (crisp ink), Pencil (paper grain),
 * Light (dodge/burn luminance modulation), Eraser, and Blur.
 */
export function stampBrushDab(
  surface: PixelSurface,
  cx: number,
  cy: number,
  brush: BrushSettings,
  mode: "paint" | "erase" | "blur",
  pressure = 1,
  selection: SelectionState | null = null,
): void {
  const radius = Math.max(1, (brush.size * (0.45 + 0.55 * pressure)) / 2);
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const x1 = Math.min(surface.width - 1, Math.ceil(cx + radius + 1));
  const y1 = Math.min(surface.height - 1, Math.ceil(cy + radius + 1));
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;
  if (rw <= 0 || rh <= 0) return;

  const imgData = surface.ctx.getImageData(x0, y0, rw, rh);
  const data = imgData.data;

  if (mode === "blur") {
    const copy = new Uint8ClampedArray(data);
    for (let py = 0; py < rh; py++) {
      for (let px = 0; px < rw; px++) {
        const gx = x0 + px;
        const gy = y0 + py;
        const dist = Math.hypot(gx - cx, gy - cy);
        if (dist > radius || !isPointInSelection(gx, gy, selection)) continue;
        const falloff = Math.max(0, 1 - dist / radius) * brush.opacity;
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const nx = Math.max(0, Math.min(rw - 1, px + ox));
            const ny = Math.max(0, Math.min(rh - 1, py + oy));
            const ni = (ny * rw + nx) * 4;
            r += copy[ni]!;
            g += copy[ni + 1]!;
            b += copy[ni + 2]!;
            a += copy[ni + 3]!;
            count++;
          }
        }
        const i = (py * rw + px) * 4;
        data[i] = Math.round(copy[i]! + (r / count - copy[i]!) * falloff);
        data[i + 1] = Math.round(copy[i + 1]! + (g / count - copy[i + 1]!) * falloff);
        data[i + 2] = Math.round(copy[i + 2]! + (b / count - copy[i + 2]!) * falloff);
        data[i + 3] = Math.round(copy[i + 3]! + (a / count - copy[i + 3]!) * falloff);
      }
    }
    surface.ctx.putImageData(imgData, x0, y0);
    return;
  }

  const [fr, fg, fb] = hexToRgba01(brush.color, 1);
  const sR = Math.round(fr * 255);
  const sG = Math.round(fg * 255);
  const sB = Math.round(fb * 255);
  const hardness =
    brush.preset === "pen" ? 0.94 : brush.preset === "pencil" ? 0.78 : brush.hardness;
  const innerR = radius * Math.min(0.98, hardness);

  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      const gx = x0 + px;
      const gy = y0 + py;
      const dist = Math.hypot(gx - cx, gy - cy);
      if (dist > radius || !isPointInSelection(gx, gy, selection)) continue;

      let cov =
        dist <= innerR
          ? 1
          : Math.max(0, 1 - (dist - innerR) / Math.max(0.5, radius - innerR));
      // Smooth cubic falloff
      cov = cov * cov * (3 - 2 * cov);

      if (brush.preset === "pencil") {
        // Subtle deterministic paper grain
        const grain = (Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1;
        cov *= 0.65 + 0.35 * Math.abs(grain);
      }

      const alpha = Math.max(0, Math.min(1, cov * brush.opacity));
      if (alpha <= 0.001) continue;
      const i = (py * rw + px) * 4;

      if (mode === "erase") {
        data[i + 3] = Math.round(data[i + 3]! * (1 - alpha));
        continue;
      }

      if (brush.preset === "light") {
        // Compositor Light brush: dodge/burn toward foreground tone
        const lum = (sR * 0.299 + sG * 0.587 + sB * 0.114) / 255;
        const delta = (lum - 0.5) * 2 * alpha * 90;
        data[i] = Math.max(0, Math.min(255, Math.round(data[i]! + delta)));
        data[i + 1] = Math.max(0, Math.min(255, Math.round(data[i + 1]! + delta)));
        data[i + 2] = Math.max(0, Math.min(255, Math.round(data[i + 2]! + delta)));
        if (data[i + 3]! < 255) {
          data[i + 3] = Math.min(255, Math.round(data[i + 3]! + alpha * 180));
        }
        continue;
      }

      // Standard Porter-Duff source-over
      const da = data[i + 3]! / 255;
      const outA = alpha + da * (1 - alpha);
      if (outA > 0.0001) {
        data[i] = Math.round((sR * alpha + data[i]! * da * (1 - alpha)) / outA);
        data[i + 1] = Math.round((sG * alpha + data[i + 1]! * da * (1 - alpha)) / outA);
        data[i + 2] = Math.round((sB * alpha + data[i + 2]! * da * (1 - alpha)) / outA);
        data[i + 3] = Math.round(outA * 255);
      }
    }
  }
  surface.ctx.putImageData(imgData, x0, y0);
}

/**
 * Interpolates brush dabs smoothly along a pointer stroke segment.
 */
export function strokeBrushSegment(
  surface: PixelSurface,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  brush: BrushSettings,
  mode: "paint" | "erase" | "blur",
  pressure = 1,
  selection: SelectionState | null = null,
): void {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const step = Math.max(1.5, brush.size * 0.18);
  const steps = Math.max(1, Math.ceil(dist / step));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 1 : i / steps;
    stampBrushDab(
      surface,
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t,
      brush,
      mode,
      pressure,
      selection,
    );
  }
}

/**
 * Clone Stamp kernel: copies pixels from (cx + offsetX, cy + offsetY) with soft brush falloff.
 */
export function stampCloneDab(
  surface: PixelSurface,
  cx: number,
  cy: number,
  offsetX: number,
  offsetY: number,
  brush: BrushSettings,
): void {
  const radius = Math.max(2, brush.size / 2);
  const x0 = Math.max(0, Math.floor(cx - radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const x1 = Math.min(surface.width - 1, Math.ceil(cx + radius));
  const y1 = Math.min(surface.height - 1, Math.ceil(cy + radius));
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;
  if (rw <= 0 || rh <= 0) return;

  const full = surface.ctx.getImageData(0, 0, surface.width, surface.height);
  const srcData = full.data;
  const dstData = new Uint8ClampedArray(srcData);
  const innerR = radius * Math.min(0.95, brush.hardness);

  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      const dist = Math.hypot(gx - cx, gy - cy);
      if (dist > radius) continue;
      const sx = Math.round(gx + offsetX);
      const sy = Math.round(gy + offsetY);
      if (sx < 0 || sy < 0 || sx >= surface.width || sy >= surface.height) continue;
      let cov = dist <= innerR ? 1 : Math.max(0, 1 - (dist - innerR) / Math.max(0.5, radius - innerR));
      cov = cov * cov * (3 - 2 * cov) * brush.opacity;
      const di = (gy * surface.width + gx) * 4;
      const si = (sy * surface.width + sx) * 4;
      dstData[di] = Math.round(srcData[di]! + (srcData[si]! - srcData[di]!) * cov);
      dstData[di + 1] = Math.round(srcData[di + 1]! + (srcData[si + 1]! - srcData[di + 1]!) * cov);
      dstData[di + 2] = Math.round(srcData[di + 2]! + (srcData[si + 2]! - srcData[di + 2]!) * cov);
      dstData[di + 3] = Math.round(srcData[di + 3]! + (srcData[si + 3]! - srcData[di + 3]!) * cov);
    }
  }
  surface.ctx.putImageData(new ImageData(dstData, surface.width, surface.height), 0, 0);
}

/**
 * Spot Healing kernel (adapted from Compositor's HealPixels.c):
 * Samples the clean surrounding perimeter ring and smoothly inpaints the spot with texture blending.
 */
export function applySpotHeal(
  surface: PixelSurface,
  cx: number,
  cy: number,
  radius: number,
): void {
  const r = Math.max(3, Math.round(radius));
  const outer = r + Math.max(3, Math.round(r * 0.35));
  const x0 = Math.max(0, Math.floor(cx - outer));
  const y0 = Math.max(0, Math.floor(cy - outer));
  const x1 = Math.min(surface.width - 1, Math.ceil(cx + outer));
  const y1 = Math.min(surface.height - 1, Math.ceil(cy + outer));
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;
  if (rw <= 0 || rh <= 0) return;

  const imgData = surface.ctx.getImageData(x0, y0, rw, rh);
  const data = imgData.data;

  // Collect boundary ring samples around the spot
  const ring: Array<{ x: number; y: number; r: number; g: number; b: number; a: number }> = [];
  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      const dist = Math.hypot(x0 + px - cx, y0 + py - cy);
      if (dist >= r && dist <= outer) {
        const i = (py * rw + px) * 4;
        ring.push({
          x: x0 + px,
          y: y0 + py,
          r: data[i]!,
          g: data[i + 1]!,
          b: data[i + 2]!,
          a: data[i + 3]!,
        });
      }
    }
  }
  if (ring.length === 0) return;

  // Subsample ring for fast O(N) inverse-distance harmonic interpolation
  const step = Math.max(1, Math.floor(ring.length / 48));
  const samples = ring.filter((_, idx) => idx % step === 0);

  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      const gx = x0 + px;
      const gy = y0 + py;
      const dist = Math.hypot(gx - cx, gy - cy);
      if (dist > r) continue;

      let wr = 0, wg = 0, wb = 0, wa = 0, wSum = 0;
      for (const s of samples) {
        const d2 = (gx - s.x) * (gx - s.x) + (gy - s.y) * (gy - s.y) + 1;
        const w = 1 / d2;
        wr += s.r * w;
        wg += s.g * w;
        wb += s.b * w;
        wa += s.a * w;
        wSum += w;
      }
      const blend = Math.min(1, (1 - dist / r) * 1.45);
      const i = (py * rw + px) * 4;
      data[i] = Math.round(data[i]! + (wr / wSum - data[i]!) * blend);
      data[i + 1] = Math.round(data[i + 1]! + (wg / wSum - data[i + 1]!) * blend);
      data[i + 2] = Math.round(data[i + 2]! + (wb / wSum - data[i + 2]!) * blend);
      data[i + 3] = Math.round(data[i + 3]! + (wa / wSum - data[i + 3]!) * blend);
    }
  }

  surface.ctx.putImageData(imgData, x0, y0);
}

/**
 * Content-Aware Fill for rectangular/elliptical selections (adapted from Compositor's PatchPixels.c):
 * Diffuses surrounding boundary pixels inward across the selected region.
 */
export function applyContentAwareFill(
  surface: PixelSurface,
  selection: SelectionState,
): void {
  const b = selection.bounds;
  const x0 = Math.max(0, Math.floor(b.x));
  const y0 = Math.max(0, Math.floor(b.y));
  const x1 = Math.min(surface.width - 1, Math.ceil(b.x + b.width));
  const y1 = Math.min(surface.height - 1, Math.ceil(b.y + b.height));
  if (x1 <= x0 || y1 <= y0) return;

  const pad = 8;
  const rx0 = Math.max(0, x0 - pad);
  const ry0 = Math.max(0, y0 - pad);
  const rx1 = Math.min(surface.width - 1, x1 + pad);
  const ry1 = Math.min(surface.height - 1, y1 + pad);
  const rw = rx1 - rx0 + 1;
  const rh = ry1 - ry0 + 1;

  const imgData = surface.ctx.getImageData(rx0, ry0, rw, rh);
  const data = imgData.data;

  // Iterative multi-pass boundary diffusion (fast, smooth, deterministic)
  const mask = new Uint8Array(rw * rh);
  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      if (isPointInSelection(rx0 + px, ry0 + py, selection)) {
        mask[py * rw + px] = 1;
      }
    }
  }

  const iterations = Math.min(48, Math.max(12, Math.round(Math.max(b.width, b.height) * 0.35)));
  const work = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) work[i] = data[i]!;

  for (let iter = 0; iter < iterations; iter++) {
    for (let py = 1; py < rh - 1; py++) {
      for (let px = 1; px < rw - 1; px++) {
        if (mask[py * rw + px] !== 1) continue;
        const idx = (py * rw + px) * 4;
        const l = idx - 4;
        const r = idx + 4;
        const u = idx - rw * 4;
        const d = idx + rw * 4;
        for (let c = 0; c < 4; c++) {
          work[idx + c] = (work[l + c]! + work[r + c]! + work[u + c]! + work[d + c]!) * 0.25;
        }
      }
    }
  }

  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      if (mask[py * rw + px] !== 1) continue;
      const idx = (py * rw + px) * 4;
      data[idx] = Math.round(work[idx]!);
      data[idx + 1] = Math.round(work[idx + 1]!);
      data[idx + 2] = Math.round(work[idx + 2]!);
      data[idx + 3] = Math.round(work[idx + 3]!);
    }
  }

  surface.ctx.putImageData(imgData, rx0, ry0);
}

/**
 * Magic Wand flood-fill selection returning bounding box & mask.
 */
export function computeMagicWandSelection(
  surface: PixelSurface,
  startX: number,
  startY: number,
  tolerance: number,
): SelectionState | null {
  const sx = Math.max(0, Math.min(surface.width - 1, Math.round(startX)));
  const sy = Math.max(0, Math.min(surface.height - 1, Math.round(startY)));
  const imgData = surface.ctx.getImageData(0, 0, surface.width, surface.height);
  const data = imgData.data;
  const w = surface.width;
  const h = surface.height;
  const startIdx = (sy * w + sx) * 4;
  const sr = data[startIdx]!;
  const sg = data[startIdx + 1]!;
  const sb = data[startIdx + 2]!;
  const sa = data[startIdx + 3]!;
  const tol2 = tolerance * tolerance * 3;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  queue[tail++] = sy * w + sx;
  visited[sy * w + sx] = 1;

  let minX = sx, maxX = sx, minY = sy, maxY = sy;

  while (head < tail) {
    const pos = queue[head++]!;
    const px = pos % w;
    const py = (pos - px) / w;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;

    const neighbors = [
      px > 0 ? pos - 1 : -1,
      px < w - 1 ? pos + 1 : -1,
      py > 0 ? pos - w : -1,
      py < h - 1 ? pos + w : -1,
    ];
    for (const n of neighbors) {
      if (n < 0 || visited[n]) continue;
      const ni = n * 4;
      const dr = data[ni]! - sr;
      const dg = data[ni + 1]! - sg;
      const db = data[ni + 2]! - sb;
      const da = data[ni + 3]! - sa;
      if (dr * dr + dg * dg + db * db + da * da <= tol2) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  return {
    kind: "rect",
    bounds: { x: minX, y: minY, width: Math.max(1, maxX - minX + 1), height: Math.max(1, maxY - minY + 1) },
    feather: 0,
  };
}

/**
 * Draws a linear gradient from (x0, y0) to (x1, y1) using foreground -> background colors.
 */
export function applyLinearGradient(
  surface: PixelSurface,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colorStart: string,
  colorEnd: string,
  opacity = 1,
): void {
  const ctx = surface.ctx;
  ctx.save();
  ctx.globalAlpha = opacity;
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, colorStart);
  grad.addColorStop(1, colorEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, surface.width, surface.height);
  ctx.restore();
}

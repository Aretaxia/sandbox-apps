import { loadSurfaceFromDataUrl } from "./pixelOps.ts";

/**
 * Local, zero-cloud Background Removal for Intel Mac + Windows + Apple Silicon.
 * Uses border-seeded color clustering + flood-fill matte + soft edge feathering
 * to cleanly isolate foreground subjects on a transparent layer.
 */
export async function removeLayerBackground(
  imageDataUrl: string,
  width: number,
  height: number,
  tolerance = 36,
): Promise<string> {
  const surface = await loadSurfaceFromDataUrl(imageDataUrl, width, height);
  const w = surface.width;
  const h = surface.height;
  const img = surface.ctx.getImageData(0, 0, w, h);
  const data = img.data;

  // Sample border pixels to estimate background color distribution
  const borderSamples: Array<readonly [number, number, number]> = [];
  const stepX = Math.max(1, Math.floor(w / 32));
  const stepY = Math.max(1, Math.floor(h / 32));
  for (let x = 0; x < w; x += stepX) {
    const topI = x * 4;
    const botI = ((h - 1) * w + x) * 4;
    borderSamples.push([data[topI]!, data[topI + 1]!, data[topI + 2]!]);
    borderSamples.push([data[botI]!, data[botI + 1]!, data[botI + 2]!]);
  }
  for (let y = 0; y < h; y += stepY) {
    const leftI = y * w * 4;
    const rightI = (y * w + (w - 1)) * 4;
    borderSamples.push([data[leftI]!, data[leftI + 1]!, data[leftI + 2]!]);
    borderSamples.push([data[rightI]!, data[rightI + 1]!, data[rightI + 2]!]);
  }

  // Compute median-ish cluster centroid from corners
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ].map((idx) => [data[idx]!, data[idx + 1]!, data[idx + 2]!] as const);

  const bgDist = (r: number, g: number, b: number): number => {
    let minD = Number.POSITIVE_INFINITY;
    for (const c of corners) {
      const d = Math.hypot(r - c[0], g - c[1], b - c[2]);
      if (d < minD) minD = d;
    }
    return minD;
  };

  // Flood-fill from all border pixels that match background tolerance
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const pos = y * w + x;
    if (isBg[pos]) return;
    const i = pos * 4;
    if (data[i + 3]! < 16 || bgDist(data[i]!, data[i + 1]!, data[i + 2]!) <= tolerance * 1.35) {
      isBg[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++]!;
    const px = pos % w;
    const py = (pos - px) / w;
    const pi = pos * 4;
    const pr = data[pi]!;
    const pg = data[pi + 1]!;
    const pb = data[pi + 2]!;

    const neighbors = [
      px > 0 ? pos - 1 : -1,
      px < w - 1 ? pos + 1 : -1,
      py > 0 ? pos - w : -1,
      py < h - 1 ? pos + w : -1,
    ];
    for (const n of neighbors) {
      if (n < 0 || isBg[n]) continue;
      const ni = n * 4;
      const localDiff = Math.hypot(data[ni]! - pr, data[ni + 1]! - pg, data[ni + 2]! - pb);
      const globalDiff = bgDist(data[ni]!, data[ni + 1]!, data[ni + 2]!);
      if (globalDiff <= tolerance || (localDiff <= tolerance * 0.45 && globalDiff <= tolerance * 1.85)) {
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Soft 1px alpha feather on subject boundary for clean edges
  const alphaOut = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const pos = y * w + x;
      if (isBg[pos]) {
        alphaOut[pos] = 0;
        continue;
      }
      let bgNeighbors = 0;
      if (x > 0 && isBg[pos - 1]) bgNeighbors++;
      if (x < w - 1 && isBg[pos + 1]) bgNeighbors++;
      if (y > 0 && isBg[pos - w]) bgNeighbors++;
      if (y < h - 1 && isBg[pos + w]) bgNeighbors++;
      const origA = data[pos * 4 + 3]!;
      alphaOut[pos] = bgNeighbors > 0 ? Math.round(origA * (1 - bgNeighbors * 0.18)) : origA;
    }
  }

  for (let pos = 0; pos < w * h; pos++) {
    data[pos * 4 + 3] = alphaOut[pos]!;
  }

  surface.ctx.putImageData(img, 0, 0);
  return surface.canvas.toDataURL("image/png");
}

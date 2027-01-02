import {
  ADJUSTMENT_FRAGMENT_SHADER,
  COMPOSITE_LAYER_FRAGMENT_SHADER,
  DISPLAY_FRAGMENT_SHADER,
  FILTER_FRAGMENT_SHADER,
  LAYER_QUAD_VERTEX_SHADER,
  VERTEX_SHADER_SOURCE,
} from "./shaders.ts";
import { effectiveLayerOpacity, isLayerEffectivelyVisible } from "./documentStore.ts";
import type {
  AdjustmentKind,
  BlendMode,
  FilterKind,
  ShapeLayerData,
  StudioDocument,
  StudioLayer,
  TextLayerData,
} from "../types/document.ts";

export const NATIVE_CANVAS2D_BLEND_MODES: Partial<Record<BlendMode, GlobalCompositeOperation>> = {
  normal: "source-over",
  darken: "darken",
  multiply: "multiply",
  "color-burn": "color-burn",
  lighten: "lighten",
  screen: "screen",
  "color-dodge": "color-dodge",
  overlay: "overlay",
  "soft-light": "soft-light",
  "hard-light": "hard-light",
  difference: "difference",
  exclusion: "exclusion",
  hue: "hue",
  saturation: "saturation",
  color: "color",
  luminosity: "luminosity",
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function blendColorDodgeC(b: number, s: number): number {
  return b <= 0 ? 0 : s >= 1 ? 1 : Math.min(1, b / Math.max(1 - s, 0.0001));
}

function blendColorBurnC(b: number, s: number): number {
  return b >= 1 ? 1 : s <= 0 ? 0 : 1 - Math.min(1, (1 - b) / Math.max(s, 0.0001));
}

function blendChannel2D(b: number, s: number, mode: BlendMode): number {
  switch (mode) {
    case "linear-burn":
      return Math.max(b + s - 1, 0);
    case "linear-dodge":
      return Math.min(b + s, 1);
    case "vivid-light":
      return s <= 0.5 ? blendColorBurnC(b, 2 * s) : blendColorDodgeC(b, 2 * (s - 0.5));
    case "linear-light":
      return clamp01(b + 2 * s - 1);
    case "pin-light":
      return s <= 0.5 ? Math.min(b, 2 * s) : Math.max(b, 2 * s - 1);
    case "subtract":
      return Math.max(b - s, 0);
    case "divide":
      return Math.min(b / Math.max(s, 0.0001), 1);
    default:
      return s;
  }
}

export function blendImageBuffers2D(
  dstData: Uint8ClampedArray,
  srcData: Uint8ClampedArray,
  mode: BlendMode,
  opacity: number,
): void {
  const len = Math.min(dstData.length, srcData.length);
  for (let i = 0; i < len; i += 4) {
    const rawSa = (srcData[i + 3]! / 255) * opacity;
    const sa = clamp01(rawSa);
    if (sa <= 0.0001) continue;

    const da = dstData[i + 3]! / 255;
    const sr = srcData[i]! / 255;
    const sg = srcData[i + 1]! / 255;
    const sb = srcData[i + 2]! / 255;
    const dr = dstData[i]! / 255;
    const dg = dstData[i + 1]! / 255;
    const db = dstData[i + 2]! / 255;

    const br = blendChannel2D(dr, sr, mode);
    const bg = blendChannel2D(dg, sg, mode);
    const bb = blendChannel2D(db, sb, mode);

    const outA = sa + da * (1 - sa);
    if (outA <= 0.0001) {
      dstData[i] = 0;
      dstData[i + 1] = 0;
      dstData[i + 2] = 0;
      dstData[i + 3] = 0;
      continue;
    }

    const dstPremulR = dr * da;
    const dstPremulG = dg * da;
    const dstPremulB = db * da;
    const outPremulR = sa * ((1 - da) * sr + da * br) + dstPremulR * (1 - sa);
    const outPremulG = sa * ((1 - da) * sg + da * bg) + dstPremulG * (1 - sa);
    const outPremulB = sa * ((1 - da) * sb + da * bb) + dstPremulB * (1 - sa);

    dstData[i] = Math.round(clamp01(outPremulR / outA) * 255);
    dstData[i + 1] = Math.round(clamp01(outPremulG / outA) * 255);
    dstData[i + 2] = Math.round(clamp01(outPremulB / outA) * 255);
    dstData[i + 3] = Math.round(clamp01(outA) * 255);
  }
}

const BLEND_MODE_INDEX: Record<BlendMode, number> = {
  normal: 0,
  darken: 1,
  multiply: 2,
  "color-burn": 3,
  "linear-burn": 4,
  lighten: 5,
  screen: 6,
  "color-dodge": 7,
  "linear-dodge": 8,
  overlay: 9,
  "soft-light": 10,
  "hard-light": 11,
  "vivid-light": 12,
  "linear-light": 13,
  "pin-light": 14,
  difference: 15,
  exclusion: 16,
  subtract: 17,
  divide: 18,
  hue: 19,
  saturation: 20,
  color: 21,
  luminosity: 22,
};

const ADJUSTMENT_KIND_INDEX: Record<AdjustmentKind, number> = {
  exposure: 0,
  "hue-saturation": 1,
  levels: 2,
  curves: 3,
  "color-balance": 4,
  "black-white": 5,
  "gradient-map": 6,
  invert: 7,
};

const FILTER_KIND_INDEX: Record<FilterKind, number> = {
  "gaussian-blur": 0,
  "motion-blur": 1,
  sharpen: 2,
  grain: 3,
  vignette: 4,
  bloom: 5,
  "rgb-split": 6,
};

export function hexToRgba01(hex: string, alpha = 1): readonly [number, number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean === "transparent" || clean.length === 0) return [0, 0, 0, 0];
  let r = 0;
  let g = 0;
  let b = 0;
  if (clean.length === 3) {
    r = parseInt(clean[0]! + clean[0]!, 16);
    g = parseInt(clean[1]! + clean[1]!, 16);
    b = parseInt(clean[2]! + clean[2]!, 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  }
  return [
    Number.isFinite(r) ? r / 255 : 0,
    Number.isFinite(g) ? g / 255 : 0,
    Number.isFinite(b) ? b / 255 : 0,
    Math.max(0, Math.min(1, alpha)),
  ];
}

function renderShapeToCanvas(
  shape: ShapeLayerData,
  width: number,
  height: number,
  effects?: StudioLayer["effects"],
): HTMLCanvasElement {
  const pad = computeEffectsPadding(effects);
  const w = Math.max(1, Math.round(width) + pad * 2);
  const h = Math.max(1, Math.round(height) + pad * 2);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const drawPath = () => {
    const x = pad;
    const y = pad;
    const sw = Math.max(1, width);
    const sh = Math.max(1, height);
    ctx.beginPath();
    if (shape.shape === "ellipse") {
      ctx.ellipse(x + sw / 2, y + sh / 2, sw / 2, sh / 2, 0, 0, Math.PI * 2);
    } else if (shape.shape === "rounded-rect") {
      const r = Math.min(shape.cornerRadius, sw / 2, sh / 2);
      ctx.roundRect(x, y, sw, sh, r);
    } else if (shape.shape === "line") {
      ctx.moveTo(x, y + sh / 2);
      ctx.lineTo(x + sw, y + sh / 2);
    } else if (shape.shape === "polygon") {
      const sides = Math.max(3, Math.min(16, shape.sides ?? 6));
      const cx = x + sw / 2;
      const cy = y + sh / 2;
      const rx = sw / 2;
      const ry = sh / 2;
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(angle) * rx;
        const py = cy + Math.sin(angle) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      ctx.rect(x, y, sw, sh);
    }
  };

  applyCanvasShadowEffects(ctx, effects);

  const fillAlpha = (shape.fillOpacity ?? 1) * (effects?.fillOpacity ?? 1);
  if (shape.fill && shape.fill !== "transparent" && shape.shape !== "line" && fillAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = fillAlpha;
    ctx.fillStyle = shape.fill;
    drawPath();
    ctx.fill();
    ctx.restore();
  }

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;

  if (shape.stroke && shape.stroke !== "transparent" && shape.strokeWidth > 0) {
    ctx.save();
    ctx.strokeStyle = shape.stroke;
    ctx.lineWidth = shape.strokeWidth;
    drawPath();
    ctx.stroke();
    ctx.restore();
  }

  if (effects?.stroke?.enabled && effects.stroke.width > 0) {
    ctx.save();
    ctx.globalAlpha = effects.stroke.opacity;
    ctx.strokeStyle = effects.stroke.color;
    ctx.lineWidth = effects.stroke.width * 2;
    drawPath();
    ctx.stroke();
    ctx.restore();
  }

  return canvas;
}

function renderTextToCanvas(
  textData: TextLayerData,
  width: number,
  height: number,
  effects?: StudioLayer["effects"],
): HTMLCanvasElement {
  const pad = computeEffectsPadding(effects);
  const w = Math.max(1, Math.round(width) + pad * 2);
  const h = Math.max(1, Math.round(height) + pad * 2);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.font = `${textData.fontStyle} ${textData.fontWeight} ${textData.fontSize}px ${textData.fontFamily}`;
  ctx.textBaseline = "top";
  ctx.textAlign = textData.align;

  const lines = textData.text.split("\n");
  const linePx = textData.fontSize * textData.lineHeight;
  const totalHeight = lines.length * linePx;
  const startY = pad + Math.max(0, (height - totalHeight) / 2);
  const anchorX =
    textData.align === "center"
      ? pad + width / 2
      : textData.align === "right"
        ? pad + width
        : pad;

  applyCanvasShadowEffects(ctx, effects);

  const fillAlpha = effects?.fillOpacity ?? 1;
  if (fillAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = fillAlpha;
    ctx.fillStyle = textData.color;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i] ?? "", anchorX, startY + i * linePx);
    }
    ctx.restore();
  }

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;

  if (effects?.stroke?.enabled && effects.stroke.width > 0) {
    ctx.save();
    ctx.globalAlpha = effects.stroke.opacity;
    ctx.strokeStyle = effects.stroke.color;
    ctx.lineWidth = effects.stroke.width;
    ctx.lineJoin = "round";
    for (let i = 0; i < lines.length; i++) {
      ctx.strokeText(lines[i] ?? "", anchorX, startY + i * linePx);
    }
    ctx.restore();
  }

  return canvas;
}

function computeEffectsPadding(effects?: StudioLayer["effects"]): number {
  if (!effects) return 0;
  let pad = 0;
  if (effects.stroke?.enabled) pad = Math.max(pad, Math.ceil(effects.stroke.width) + 2);
  if (effects.outerGlow?.enabled) pad = Math.max(pad, Math.ceil(effects.outerGlow.blur * 1.5) + 4);
  if (effects.dropShadow?.enabled) {
    const reach =
      Math.max(Math.abs(effects.dropShadow.offsetX), Math.abs(effects.dropShadow.offsetY)) +
      Math.ceil(effects.dropShadow.blur * 1.5) +
      4;
    pad = Math.max(pad, reach);
  }
  return Math.min(pad, 160);
}

function applyCanvasShadowEffects(
  ctx: CanvasRenderingContext2D,
  effects?: StudioLayer["effects"],
): void {
  if (effects?.dropShadow?.enabled) {
    const [r, g, b] = hexToRgba01(effects.dropShadow.color, effects.dropShadow.opacity);
    ctx.shadowColor = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${effects.dropShadow.opacity})`;
    ctx.shadowBlur = effects.dropShadow.blur;
    ctx.shadowOffsetX = effects.dropShadow.offsetX;
    ctx.shadowOffsetY = effects.dropShadow.offsetY;
  } else if (effects?.outerGlow?.enabled) {
    const [r, g, b] = hexToRgba01(effects.outerGlow.color, effects.outerGlow.opacity);
    ctx.shadowColor = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${effects.outerGlow.opacity})`;
    ctx.shadowBlur = effects.outerGlow.blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create WebGL2 shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) throw new Error("Failed to create WebGL2 program");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) ?? "Unknown program link error";
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

interface FramebufferPair {
  readonly fb: WebGLFramebuffer;
  readonly tex: WebGLTexture;
}

interface CachedTextureEntry {
  readonly signature: string;
  readonly texture: WebGLTexture;
  readonly padding: number;
}

export class WebGLStudioCompositor {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext | null;
  private readonly fallback2d: CanvasRenderingContext2D | null;
  private readonly imageCache = new Map<string, HTMLImageElement>();
  private readonly textureCache = new Map<string, CachedTextureEntry>();
  private readonly maskTextureCache = new Map<string, CachedTextureEntry>();
  private readonly onImageLoaded: (() => void) | undefined;

  private compositeProg: WebGLProgram | null = null;
  private adjustmentProg: WebGLProgram | null = null;
  private filterProg: WebGLProgram | null = null;
  private displayProg: WebGLProgram | null = null;
  private fullQuadVao: WebGLVertexArrayObject | null = null;
  private layerQuadVao: WebGLVertexArrayObject | null = null;
  private fbA: FramebufferPair | null = null;
  private fbB: FramebufferPair | null = null;
  private fbClip: FramebufferPair | null = null;
  private fbWidth = 0;
  private fbHeight = 0;
  private scratch2dCanvas: HTMLCanvasElement | null = null;
  private scratch2dCtx: CanvasRenderingContext2D | null = null;

  constructor(canvas: HTMLCanvasElement, options?: { readonly onImageLoaded?: () => void }) {
    this.canvas = canvas;
    this.onImageLoaded = options?.onImageLoaded;
    const candidates: ReadonlyArray<WebGLContextAttributes> = [
      { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true },
      { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true },
      { alpha: true, preserveDrawingBuffer: true },
    ];
    let gl: WebGL2RenderingContext | null = null;
    for (const attrs of candidates) {
      try {
        gl = canvas.getContext("webgl2", attrs);
      } catch {
        gl = null;
      }
      if (gl) break;
    }
    if (gl) {
      try {
        this.initWebGL(gl);
        this.gl = gl;
        this.fallback2d = null;
        return;
      } catch (cause) {
        console.warn("[designer] WebGL2 init failed; falling back to Canvas2D:", cause);
      }
    } else {
      console.warn("[designer] WebGL2 context unavailable; falling back to Canvas2D.");
    }
    this.gl = null;
    this.fallback2d = canvas.getContext("2d");
  }

  get backend(): "webgl2" | "canvas2d" {
    return this.gl ? "webgl2" : "canvas2d";
  }

  private initWebGL(gl: WebGL2RenderingContext): void {
    this.compositeProg = linkProgram(gl, LAYER_QUAD_VERTEX_SHADER, COMPOSITE_LAYER_FRAGMENT_SHADER);
    this.adjustmentProg = linkProgram(gl, VERTEX_SHADER_SOURCE, ADJUSTMENT_FRAGMENT_SHADER);
    this.filterProg = linkProgram(gl, VERTEX_SHADER_SOURCE, FILTER_FRAGMENT_SHADER);
    this.displayProg = linkProgram(gl, VERTEX_SHADER_SOURCE, DISPLAY_FRAGMENT_SHADER);

    // Full-screen quad (-1..1 pos, 0..1 uv)
    const fullVerts = new Float32Array([
      -1, -1, 0, 0,
       1, -1, 1, 0,
      -1,  1, 0, 1,
       1,  1, 1, 1,
    ]);
    this.fullQuadVao = this.createQuadVao(gl, fullVerts);

    // Unit layer quad (0..1 pos, 0..1 uv)
    const unitVerts = new Float32Array([
      0, 0, 0, 0,
      1, 0, 1, 0,
      0, 1, 0, 1,
      1, 1, 1, 1,
    ]);
    this.layerQuadVao = this.createQuadVao(gl, unitVerts);
  }

  private createQuadVao(gl: WebGL2RenderingContext, data: Float32Array): WebGLVertexArrayObject {
    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    if (!vao || !buf) throw new Error("Failed to allocate WebGL2 VAO");
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    gl.bindVertexArray(null);
    return vao;
  }

  private createFramebuffer(gl: WebGL2RenderingContext, width: number, height: number): FramebufferPair {
    const tex = gl.createTexture();
    const fb = gl.createFramebuffer();
    if (!tex || !fb) throw new Error("Failed to allocate WebGL2 framebuffer");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb, tex };
  }

  private ensureFramebuffers(gl: WebGL2RenderingContext, width: number, height: number): void {
    if (this.fbWidth === width && this.fbHeight === height && this.fbA && this.fbB && this.fbClip) {
      return;
    }
    for (const pair of [this.fbA, this.fbB, this.fbClip]) {
      if (pair) {
        gl.deleteFramebuffer(pair.fb);
        gl.deleteTexture(pair.tex);
      }
    }
    this.fbA = this.createFramebuffer(gl, width, height);
    this.fbB = this.createFramebuffer(gl, width, height);
    this.fbClip = this.createFramebuffer(gl, width, height);
    this.fbWidth = width;
    this.fbHeight = height;
  }

  private getOrLoadImage(src: string): HTMLImageElement | null {
    const existing = this.imageCache.get(src);
    if (existing) {
      return existing.complete && existing.naturalWidth > 0 ? existing : null;
    }
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      this.onImageLoaded?.();
    };
    img.onerror = () => {
      if (this.imageCache.get(src) === img) {
        this.imageCache.delete(src);
      }
    };
    img.src = src;
    this.imageCache.set(src, img);
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  private clampTextureSource(gl: WebGL2RenderingContext, source: TexImageSource): TexImageSource {
    const maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    const width =
      source instanceof HTMLImageElement
        ? source.naturalWidth
        : "width" in source
          ? Number(source.width)
          : 0;
    const height =
      source instanceof HTMLImageElement
        ? source.naturalHeight
        : "height" in source
          ? Number(source.height)
          : 0;
    if (width <= maxTex && height <= maxTex) return source;
    const ratio = Math.min(maxTex / Math.max(1, width), maxTex / Math.max(1, height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.floor(width * ratio));
    c.height = Math.max(1, Math.floor(height * ratio));
    const ctx = c.getContext("2d");
    if (ctx && (source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) {
      ctx.drawImage(source, 0, 0, c.width, c.height);
      return c;
    }
    return source;
  }

  private uploadSourceTexture(
    gl: WebGL2RenderingContext,
    key: string,
    signature: string,
    source: TexImageSource,
    padding: number,
    cache: Map<string, CachedTextureEntry>,
  ): CachedTextureEntry {
    const existing = cache.get(key);
    if (existing && existing.signature === signature) {
      return existing;
    }
    const safeSource = this.clampTextureSource(gl, source);
    const texture = existing?.texture ?? gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, safeSource);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const entry: CachedTextureEntry = { signature, texture, padding };
    cache.set(key, entry);
    return entry;
  }

  private resolveLayerTexture(gl: WebGL2RenderingContext, layer: StudioLayer): CachedTextureEntry | null {
    if (layer.kind === "shape" && layer.shape) {
      const sig = JSON.stringify([layer.shape, layer.transform.width, layer.transform.height, layer.effects]);
      const cached = this.textureCache.get(layer.id);
      if (cached && cached.signature === sig) return cached;
      const offscreen = renderShapeToCanvas(layer.shape, layer.transform.width, layer.transform.height, layer.effects);
      const pad = computeEffectsPadding(layer.effects);
      return this.uploadSourceTexture(gl, layer.id, sig, offscreen, pad, this.textureCache);
    }
    if (layer.kind === "text" && layer.text) {
      const sig = JSON.stringify([layer.text, layer.transform.width, layer.transform.height, layer.effects]);
      const cached = this.textureCache.get(layer.id);
      if (cached && cached.signature === sig) return cached;
      const offscreen = renderTextToCanvas(layer.text, layer.transform.width, layer.transform.height, layer.effects);
      const pad = computeEffectsPadding(layer.effects);
      return this.uploadSourceTexture(gl, layer.id, sig, offscreen, pad, this.textureCache);
    }
    if (layer.kind === "raster" && layer.imageDataUrl) {
      const img = this.getOrLoadImage(layer.imageDataUrl);
      if (!img) return null;
      const pad = computeEffectsPadding(layer.effects);
      const sig = `${layer.imageDataUrl.slice(0, 64)}:${layer.imageDataUrl.length}:${layer.imageDataUrl.slice(-32)}:${JSON.stringify(layer.effects ?? null)}`;
      const cached = this.textureCache.get(layer.id);
      if (cached && cached.signature === sig) return cached;
      if (pad > 0 || (layer.effects?.fillOpacity !== undefined && layer.effects.fillOpacity < 1)) {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth + pad * 2;
        c.height = img.naturalHeight + pad * 2;
        const ctx = c.getContext("2d");
        if (ctx) {
          applyCanvasShadowEffects(ctx, layer.effects);
          ctx.globalAlpha = layer.effects?.fillOpacity ?? 1;
          ctx.drawImage(img, pad, pad);
        }
        return this.uploadSourceTexture(gl, layer.id, sig, c, pad, this.textureCache);
      }
      return this.uploadSourceTexture(gl, layer.id, sig, img, 0, this.textureCache);
    }
    return null;
  }

  private resolveMaskTexture(gl: WebGL2RenderingContext, layer: StudioLayer): WebGLTexture | null {
    if (!layer.mask?.enabled || !layer.mask.imageDataUrl) return null;
    const img = this.getOrLoadImage(layer.mask.imageDataUrl);
    if (!img) return null;
    const sig = `${layer.mask.imageDataUrl.slice(0, 48)}:${layer.mask.imageDataUrl.length}:${layer.mask.feather}`;
    const entry = this.uploadSourceTexture(gl, `mask:${layer.id}`, sig, img, 0, this.maskTextureCache);
    return entry.texture;
  }

  render(
    doc: StudioDocument,
    options?: { readonly showCheckerboard?: boolean; readonly maxDimension?: number },
  ): void {
    const maxDim = options?.maxDimension ?? 2048;
    const scale = Math.min(1, maxDim / Math.max(doc.width, doc.height));
    const renderW = Math.max(1, Math.round(doc.width * scale));
    const renderH = Math.max(1, Math.round(doc.height * scale));

    if (this.canvas.width !== renderW || this.canvas.height !== renderH) {
      this.canvas.width = renderW;
      this.canvas.height = renderH;
    }

    if (!this.gl) {
      this.renderFallback2D(doc, renderW, renderH, scale, options?.showCheckerboard ?? true);
      return;
    }

    const gl = this.gl;
    this.ensureFramebuffers(gl, renderW, renderH);
    if (!this.fbA || !this.fbB || !this.fbClip) return;

    let readFb = this.fbA;
    let writeFb = this.fbB;

    // Clear readFb to transparent
    gl.bindFramebuffer(gl.FRAMEBUFFER, readFb.fb);
    gl.viewport(0, 0, renderW, renderH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    let lastBaseLayer: StudioLayer | null = null;

    for (const layer of doc.layers) {
      if (layer.kind === "group") continue;
      if (!isLayerEffectivelyVisible(doc, layer)) continue;
      const opacity = effectiveLayerOpacity(doc, layer);
      if (opacity <= 0.0001) continue;

      if (layer.kind === "adjustment" && layer.adjustment && this.adjustmentProg && this.fullQuadVao) {
        const maskTex = this.resolveMaskTexture(gl, layer);
        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFb.fb);
        gl.viewport(0, 0, renderW, renderH);
        gl.useProgram(this.adjustmentProg);
        gl.bindVertexArray(this.fullQuadVao);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFb.tex);
        gl.uniform1i(gl.getUniformLocation(this.adjustmentProg, "u_backdrop"), 0);

        if (maskTex) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, maskTex);
          gl.uniform1i(gl.getUniformLocation(this.adjustmentProg, "u_maskTex"), 1);
          gl.uniform1i(gl.getUniformLocation(this.adjustmentProg, "u_hasMask"), 1);
          gl.uniform1i(
            gl.getUniformLocation(this.adjustmentProg, "u_maskInverted"),
            layer.mask?.inverted ? 1 : 0,
          );
        } else {
          gl.uniform1i(gl.getUniformLocation(this.adjustmentProg, "u_hasMask"), 0);
        }

        const adj = layer.adjustment;
        gl.uniform1f(gl.getUniformLocation(this.adjustmentProg, "u_opacity"), opacity);
        gl.uniform1i(gl.getUniformLocation(this.adjustmentProg, "u_kind"), ADJUSTMENT_KIND_INDEX[adj.kind]);
        if (adj.kind === "exposure") {
          gl.uniform4f(
            gl.getUniformLocation(this.adjustmentProg, "u_p0"),
            adj.exposure ?? 0,
            adj.contrast ?? 0,
            adj.gamma ?? 1,
            0,
          );
        } else if (adj.kind === "hue-saturation") {
          gl.uniform4f(
            gl.getUniformLocation(this.adjustmentProg, "u_p0"),
            adj.hue ?? 0,
            adj.saturation ?? 0,
            adj.lightness ?? 0,
            0,
          );
        } else if (adj.kind === "levels") {
          gl.uniform4f(
            gl.getUniformLocation(this.adjustmentProg, "u_p0"),
            adj.blackPoint ?? 0,
            adj.midtone ?? 1,
            adj.whitePoint ?? 1,
            0,
          );
          gl.uniform4f(
            gl.getUniformLocation(this.adjustmentProg, "u_p1"),
            adj.outBlack ?? 0,
            adj.outWhite ?? 1,
            0,
            0,
          );
        } else if (adj.kind === "color-balance") {
          gl.uniform4f(
            gl.getUniformLocation(this.adjustmentProg, "u_p0"),
            adj.cyanRed ?? 0,
            adj.magentaGreen ?? 0,
            adj.yellowBlue ?? 0,
            0,
          );
        } else if (adj.kind === "gradient-map") {
          const [r0, g0, b0, a0] = hexToRgba01(adj.shadowColor ?? "#000000", 1);
          const [r1, g1, b1, a1] = hexToRgba01(adj.highlightColor ?? "#ffffff", 1);
          gl.uniform4f(gl.getUniformLocation(this.adjustmentProg, "u_c0"), r0, g0, b0, a0);
          gl.uniform4f(gl.getUniformLocation(this.adjustmentProg, "u_c1"), r1, g1, b1, a1);
        }
        const pts = adj.curvePoints ?? [
          [0, 0],
          [0.25, 0.25],
          [0.5, 0.5],
          [0.75, 0.75],
          [1, 1],
        ];
        gl.uniform1fv(
          gl.getUniformLocation(this.adjustmentProg, "u_curveLut"),
          new Float32Array(pts.slice(0, 5).map((p) => p[1])),
        );

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const tmp = readFb;
        readFb = writeFb;
        writeFb = tmp;
        continue;
      }

      if (layer.kind === "filter" && layer.filter && this.filterProg && this.fullQuadVao) {
        const maskTex = this.resolveMaskTexture(gl, layer);
        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFb.fb);
        gl.viewport(0, 0, renderW, renderH);
        gl.useProgram(this.filterProg);
        gl.bindVertexArray(this.fullQuadVao);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFb.tex);
        gl.uniform1i(gl.getUniformLocation(this.filterProg, "u_backdrop"), 0);

        if (maskTex) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, maskTex);
          gl.uniform1i(gl.getUniformLocation(this.filterProg, "u_maskTex"), 1);
          gl.uniform1i(gl.getUniformLocation(this.filterProg, "u_hasMask"), 1);
          gl.uniform1i(
            gl.getUniformLocation(this.filterProg, "u_maskInverted"),
            layer.mask?.inverted ? 1 : 0,
          );
        } else {
          gl.uniform1i(gl.getUniformLocation(this.filterProg, "u_hasMask"), 0);
        }

        const flt = layer.filter;
        gl.uniform2f(gl.getUniformLocation(this.filterProg, "u_texelSize"), 1 / renderW, 1 / renderH);
        gl.uniform1f(gl.getUniformLocation(this.filterProg, "u_opacity"), opacity);
        gl.uniform1i(gl.getUniformLocation(this.filterProg, "u_kind"), FILTER_KIND_INDEX[flt.kind]);
        gl.uniform4f(
          gl.getUniformLocation(this.filterProg, "u_params"),
          (flt.radius ?? 6) * scale,
          flt.angle ?? 0,
          flt.amount ?? 1,
          flt.kind === "bloom" ? (flt.threshold ?? 0.65) : (flt.softness ?? 0.5),
        );

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const tmp = readFb;
        readFb = writeFb;
        writeFb = tmp;
        continue;
      }

      // Raster / Shape / Text layer
      const texEntry = this.resolveLayerTexture(gl, layer);
      if (!texEntry || !this.compositeProg || !this.layerQuadVao || !this.displayProg || !this.fullQuadVao) {
        continue;
      }

      // Copy current readFb into writeFb first so pixels outside layer quad remain intact
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, readFb.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, writeFb.fb);
      gl.blitFramebuffer(0, 0, renderW, renderH, 0, 0, renderW, renderH, gl.COLOR_BUFFER_BIT, gl.NEAREST);

      // Prepare clipping mask texture if this layer is clipped to previous base layer
      let useClip = false;
      if (layer.clippingMask && lastBaseLayer) {
        const baseTex = this.resolveLayerTexture(gl, lastBaseLayer);
        if (baseTex) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbClip.fb);
          gl.viewport(0, 0, renderW, renderH);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          this.drawLayerQuad(gl, this.fbClip.tex, baseTex, lastBaseLayer, doc, 1, 0, null, false, false);
          useClip = true;
        }
      } else {
        lastBaseLayer = layer;
      }

      const maskTex = this.resolveMaskTexture(gl, layer);

      gl.bindFramebuffer(gl.FRAMEBUFFER, writeFb.fb);
      gl.viewport(0, 0, renderW, renderH);
      this.drawLayerQuad(
        gl,
        readFb.tex,
        texEntry,
        layer,
        doc,
        opacity,
        BLEND_MODE_INDEX[layer.blendMode] ?? 0,
        maskTex,
        Boolean(layer.mask?.inverted),
        useClip,
      );

      const tmp = readFb;
      readFb = writeFb;
      writeFb = tmp;
    }

    // Final blit to screen canvas with checkerboard / background
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, renderW, renderH);
    gl.useProgram(this.displayProg);
    gl.bindVertexArray(this.fullQuadVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, readFb.tex);
    gl.uniform1i(gl.getUniformLocation(this.displayProg!, "u_tex"), 0);
    gl.uniform2f(gl.getUniformLocation(this.displayProg!, "u_canvasSize"), renderW, renderH);
    gl.uniform1i(
      gl.getUniformLocation(this.displayProg!, "u_showChecker"),
      options?.showCheckerboard === false ? 0 : 1,
    );
    const [bgr, bgg, bgb, bga] = hexToRgba01(
      doc.backgroundColor === "transparent" ? "#000000" : doc.backgroundColor,
      doc.backgroundColor === "transparent" ? 0 : 1,
    );
    gl.uniform4f(gl.getUniformLocation(this.displayProg!, "u_bgColor"), bgr, bgg, bgb, bga);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private drawLayerQuad(
    gl: WebGL2RenderingContext,
    backdropTex: WebGLTexture,
    texEntry: CachedTextureEntry,
    layer: StudioLayer,
    doc: StudioDocument,
    opacity: number,
    blendMode: number,
    maskTex: WebGLTexture | null,
    maskInverted: boolean,
    useClip: boolean,
  ): void {
    const prog = this.compositeProg!;
    gl.useProgram(prog);
    gl.bindVertexArray(this.layerQuadVao);

    const pad = texEntry.padding;
    gl.uniform2f(gl.getUniformLocation(prog, "u_canvasSize"), doc.width, doc.height);
    gl.uniform2f(
      gl.getUniformLocation(prog, "u_layerPos"),
      layer.transform.x - pad,
      layer.transform.y - pad,
    );
    gl.uniform2f(
      gl.getUniformLocation(prog, "u_layerSize"),
      layer.transform.width + pad * 2,
      layer.transform.height + pad * 2,
    );
    gl.uniform1f(gl.getUniformLocation(prog, "u_rotation"), (layer.transform.rotation * Math.PI) / 180);
    gl.uniform2f(
      gl.getUniformLocation(prog, "u_flip"),
      layer.transform.flipX ? -1 : 1,
      layer.transform.flipY ? -1 : 1,
    );

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, backdropTex);
    gl.uniform1i(gl.getUniformLocation(prog, "u_backdrop"), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texEntry.texture);
    gl.uniform1i(gl.getUniformLocation(prog, "u_layerTex"), 1);

    if (maskTex) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.uniform1i(gl.getUniformLocation(prog, "u_maskTex"), 2);
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasMask"), 1);
      gl.uniform1i(gl.getUniformLocation(prog, "u_maskInverted"), maskInverted ? 1 : 0);
    } else {
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasMask"), 0);
    }

    if (useClip && this.fbClip) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.fbClip.tex);
      gl.uniform1i(gl.getUniformLocation(prog, "u_clipTex"), 3);
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasClip"), 1);
    } else {
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasClip"), 0);
    }

    gl.uniform1i(gl.getUniformLocation(prog, "u_blendMode"), blendMode);
    gl.uniform1f(gl.getUniformLocation(prog, "u_opacity"), opacity);

    if (layer.effects?.colorOverlay?.enabled) {
      const [cr, cg, cb] = hexToRgba01(layer.effects.colorOverlay.color, 1);
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasColorOverlay"), 1);
      gl.uniform4f(
        gl.getUniformLocation(prog, "u_colorOverlay"),
        cr,
        cg,
        cb,
        layer.effects.colorOverlay.opacity,
      );
    } else {
      gl.uniform1i(gl.getUniformLocation(prog, "u_hasColorOverlay"), 0);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private renderFallback2D(
    doc: StudioDocument,
    renderW: number,
    renderH: number,
    scale: number,
    showCheckerboard: boolean,
  ): void {
    const ctx = this.fallback2d;
    if (!ctx) return;
    ctx.clearRect(0, 0, renderW, renderH);
    if (showCheckerboard) {
      const cell = 12;
      for (let y = 0; y < renderH; y += cell) {
        for (let x = 0; x < renderW; x += cell) {
          ctx.fillStyle = ((x / cell + y / cell) & 1) === 0 ? "#282b30" : "#353942";
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }
    const drawLayerContent = (targetCtx: CanvasRenderingContext2D, layer: StudioLayer) => {
      const cx = layer.transform.x + layer.transform.width / 2;
      const cy = layer.transform.y + layer.transform.height / 2;
      targetCtx.save();
      targetCtx.translate(cx, cy);
      targetCtx.rotate((layer.transform.rotation * Math.PI) / 180);
      targetCtx.scale(layer.transform.flipX ? -1 : 1, layer.transform.flipY ? -1 : 1);
      if (layer.kind === "shape" && layer.shape) {
        const c = renderShapeToCanvas(layer.shape, layer.transform.width, layer.transform.height, layer.effects);
        targetCtx.drawImage(c, -c.width / 2, -c.height / 2);
      } else if (layer.kind === "text" && layer.text) {
        const c = renderTextToCanvas(layer.text, layer.transform.width, layer.transform.height, layer.effects);
        targetCtx.drawImage(c, -c.width / 2, -c.height / 2);
      } else if (layer.kind === "raster" && layer.imageDataUrl) {
        const img = this.getOrLoadImage(layer.imageDataUrl);
        if (img) {
          targetCtx.drawImage(
            img,
            -layer.transform.width / 2,
            -layer.transform.height / 2,
            layer.transform.width,
            layer.transform.height,
          );
        }
      }
      targetCtx.restore();
    };

    const ensureScratch2d = () => {
      if (!this.scratch2dCanvas) {
        this.scratch2dCanvas = document.createElement("canvas");
        this.scratch2dCtx = this.scratch2dCanvas.getContext("2d", { willReadFrequently: true });
      }
      if (this.scratch2dCanvas.width !== renderW || this.scratch2dCanvas.height !== renderH) {
        this.scratch2dCanvas.width = renderW;
        this.scratch2dCanvas.height = renderH;
      }
      return this.scratch2dCtx;
    };

    for (const layer of doc.layers) {
      if (!isLayerEffectivelyVisible(doc, layer)) continue;
      if (layer.kind === "group" || layer.kind === "adjustment" || layer.kind === "filter") continue;
      const opacity = effectiveLayerOpacity(doc, layer);
      if (opacity <= 0.0001) continue;

      const nativeOp = NATIVE_CANVAS2D_BLEND_MODES[layer.blendMode];
      if (nativeOp) {
        ctx.save();
        ctx.scale(scale, scale);
        ctx.globalAlpha = opacity;
        ctx.globalCompositeOperation = nativeOp;
        drawLayerContent(ctx, layer);
        ctx.restore();
        continue;
      }

      const scratch = ensureScratch2d();
      if (!scratch) {
        ctx.save();
        ctx.scale(scale, scale);
        ctx.globalAlpha = opacity;
        drawLayerContent(ctx, layer);
        ctx.restore();
        continue;
      }
      scratch.clearRect(0, 0, renderW, renderH);
      scratch.save();
      scratch.scale(scale, scale);
      drawLayerContent(scratch, layer);
      scratch.restore();

      const dstImg = ctx.getImageData(0, 0, renderW, renderH);
      const srcImg = scratch.getImageData(0, 0, renderW, renderH);
      blendImageBuffers2D(dstImg.data, srcImg.data, layer.blendMode, opacity);
      ctx.putImageData(dstImg, 0, 0);
    }
  }

  samplePixelHex(doc: StudioDocument, canvasX: number, canvasY: number): string | null {
    const x = Math.max(0, Math.min(this.canvas.width - 1, Math.round((canvasX / doc.width) * this.canvas.width)));
    const y = Math.max(0, Math.min(this.canvas.height - 1, Math.round((canvasY / doc.height) * this.canvas.height)));
    if (this.gl) {
      const px = new Uint8Array(4);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
      this.gl.readPixels(x, this.canvas.height - 1 - y, 1, 1, this.gl.RGBA, this.gl.UNSIGNED_BYTE, px);
      const toHex = (n: number) => n.toString(16).padStart(2, "0");
      return `#${toHex(px[0]!)}${toHex(px[1]!)}${toHex(px[2]!)}`;
    }
    if (this.fallback2d) {
      const px = this.fallback2d.getImageData(x, y, 1, 1).data;
      const toHex = (n: number) => n.toString(16).padStart(2, "0");
      return `#${toHex(px[0]!)}${toHex(px[1]!)}${toHex(px[2]!)}`;
    }
    return null;
  }

  dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    for (const entry of this.textureCache.values()) gl.deleteTexture(entry.texture);
    for (const entry of this.maskTextureCache.values()) gl.deleteTexture(entry.texture);
    this.textureCache.clear();
    this.maskTextureCache.clear();
    for (const pair of [this.fbA, this.fbB, this.fbClip]) {
      if (pair) {
        gl.deleteFramebuffer(pair.fb);
        gl.deleteTexture(pair.tex);
      }
    }
    for (const prog of [this.compositeProg, this.adjustmentProg, this.filterProg, this.displayProg]) {
      if (prog) gl.deleteProgram(prog);
    }
  }
}

export async function renderDocumentToCanvas(
  doc: StudioDocument,
  options?: { readonly scale?: number; readonly transparentBackground?: boolean },
): Promise<HTMLCanvasElement> {
  const scale = options?.scale ?? 1;
  const maxDim = Math.round(Math.max(doc.width, doc.height) * scale);
  // Preload all raster + mask images so export never misses unloaded textures
  const urls: Array<string> = [];
  for (const layer of doc.layers) {
    if (layer.imageDataUrl) urls.push(layer.imageDataUrl);
    if (layer.mask?.imageDataUrl) urls.push(layer.mask.imageDataUrl);
  }
  await Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = src;
        }),
    ),
  );
  const offscreen = document.createElement("canvas");
  const compositor = new WebGLStudioCompositor(offscreen);
  compositor.render(doc, {
    showCheckerboard: false,
    maxDimension: Math.max(16, Math.min(8192, maxDim)),
  });
  // Copy into a plain 2D canvas so toBlob/toDataURL works even after compositor.dispose()
  const out = document.createElement("canvas");
  out.width = offscreen.width;
  out.height = offscreen.height;
  const ctx = out.getContext("2d");
  if (ctx) {
    ctx.drawImage(offscreen, 0, 0);
  }
  compositor.dispose();
  return out;
}

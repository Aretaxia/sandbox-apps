import type {
  AdjustmentKind,
  AdjustmentLayerData,
  BlendMode,
  FilterKind,
  FilterLayerData,
  LayerEffectsData,
  LayerTransform,
  ShapeKind,
  StudioDocument,
  StudioLayer,
} from "../types/document";

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createBlankDocument(options?: {
  readonly id?: string;
  readonly title?: string;
  readonly width?: number;
  readonly height?: number;
  readonly backgroundColor?: string;
}): StudioDocument {
  const width = Math.max(16, Math.min(8192, Math.round(options?.width ?? 1200)));
  const height = Math.max(16, Math.min(8192, Math.round(options?.height ?? 800)));
  const bg = options?.backgroundColor ?? "#14161b";
  const now = new Date().toISOString();
  const baseLayer: StudioLayer = {
    id: makeId("lyr"),
    name: "Background",
    kind: "shape",
    parentId: null,
    visible: bg !== "transparent",
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: { x: 0, y: 0, width, height, rotation: 0, flipX: false, flipY: false },
    shape: {
      shape: "rectangle",
      fill: bg === "transparent" ? "#ffffff" : bg,
      fillOpacity: bg === "transparent" ? 0 : 1,
      stroke: "transparent",
      strokeWidth: 0,
      cornerRadius: 0,
    },
  };
  return {
    id: options?.id ?? makeId("comp"),
    format: "com.compositor.project",
    formatVersion: 28,
    title: options?.title?.trim() || "Untitled Canvas",
    width,
    height,
    resolution: 72,
    backgroundColor: bg,
    activeLayerId: baseLayer.id,
    selectedLayerIds: [baseLayer.id],
    layers: [baseLayer],
    updatedAt: now,
  };
}

export function getActiveLayer(doc: StudioDocument): StudioLayer | null {
  if (!doc.activeLayerId) return null;
  return doc.layers.find((layer) => layer.id === doc.activeLayerId) ?? null;
}

export function isLayerEffectivelyVisible(doc: StudioDocument, layer: StudioLayer): boolean {
  if (!layer.visible) return false;
  let parentId = layer.parentId;
  let guard = 0;
  while (parentId && guard < 64) {
    const parent = doc.layers.find((l) => l.id === parentId);
    if (!parent) break;
    if (!parent.visible) return false;
    parentId = parent.parentId;
    guard++;
  }
  return true;
}

export function effectiveLayerOpacity(doc: StudioDocument, layer: StudioLayer): number {
  let opacity = layer.opacity;
  let parentId = layer.parentId;
  let guard = 0;
  while (parentId && guard < 64) {
    const parent = doc.layers.find((l) => l.id === parentId);
    if (!parent) break;
    opacity *= parent.opacity;
    parentId = parent.parentId;
    guard++;
  }
  return Math.max(0, Math.min(1, opacity));
}

export function updateLayer(
  doc: StudioDocument,
  layerId: string,
  updater: (layer: StudioLayer) => StudioLayer,
): StudioDocument {
  let changed = false;
  const layers = doc.layers.map((layer) => {
    if (layer.id !== layerId) return layer;
    changed = true;
    return updater(layer);
  });
  if (!changed) return doc;
  return { ...doc, layers, updatedAt: new Date().toISOString() };
}

export function addLayer(
  doc: StudioDocument,
  layer: StudioLayer,
  insertIndex?: number,
): StudioDocument {
  const nextLayers = [...doc.layers];
  const idx =
    insertIndex !== undefined
      ? Math.max(0, Math.min(nextLayers.length, insertIndex))
      : doc.activeLayerId
        ? (() => {
            const activeIdx = nextLayers.findIndex((l) => l.id === doc.activeLayerId);
            return activeIdx >= 0 ? activeIdx + 1 : nextLayers.length;
          })()
        : nextLayers.length;
  nextLayers.splice(idx, 0, layer);
  return {
    ...doc,
    layers: nextLayers,
    activeLayerId: layer.id,
    selectedLayerIds: [layer.id],
    updatedAt: new Date().toISOString(),
  };
}

export function createTextLayer(
  doc: StudioDocument,
  options?: {
    readonly text?: string;
    readonly x?: number;
    readonly y?: number;
    readonly fontSize?: number;
    readonly color?: string;
    readonly fontFamily?: string;
  },
): StudioLayer {
  const fontSize = options?.fontSize ?? Math.max(24, Math.round(doc.width * 0.055));
  const width = Math.round(doc.width * 0.6);
  const height = Math.round(fontSize * 1.8);
  return {
    id: makeId("lyr"),
    name: options?.text?.slice(0, 24) || "Text Layer",
    kind: "text",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: {
      x: options?.x ?? Math.round((doc.width - width) / 2),
      y: options?.y ?? Math.round((doc.height - height) / 2),
      width,
      height,
      rotation: 0,
      flipX: false,
      flipY: false,
    },
    text: {
      text: options?.text ?? "Double-click to edit",
      fontFamily: options?.fontFamily ?? "Inter, system-ui, sans-serif",
      fontSize,
      fontWeight: 700,
      fontStyle: "normal",
      color: options?.color ?? "#ffffff",
      align: "center",
      lineHeight: 1.2,
      letterSpacing: -0.02,
    },
  };
}

export function createShapeLayer(
  doc: StudioDocument,
  shape: ShapeKind = "rounded-rect",
  options?: {
    readonly fill?: string;
    readonly stroke?: string;
    readonly strokeWidth?: number;
    readonly x?: number;
    readonly y?: number;
    readonly width?: number;
    readonly height?: number;
  },
): StudioLayer {
  const width = options?.width ?? Math.round(doc.width * 0.28);
  const height = options?.height ?? Math.round(doc.height * 0.28);
  const labels: Record<ShapeKind, string> = {
    rectangle: "Rectangle",
    "rounded-rect": "Rounded Rectangle",
    ellipse: "Ellipse",
    line: "Line",
    polygon: "Polygon",
  };
  return {
    id: makeId("lyr"),
    name: labels[shape],
    kind: "shape",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: {
      x: options?.x ?? Math.round((doc.width - width) / 2),
      y: options?.y ?? Math.round((doc.height - height) / 2),
      width,
      height,
      rotation: 0,
      flipX: false,
      flipY: false,
    },
    shape: {
      shape,
      fill: options?.fill ?? "#6366f1",
      fillOpacity: 1,
      stroke: options?.stroke ?? "transparent",
      strokeWidth: options?.strokeWidth ?? 0,
      cornerRadius: shape === "rounded-rect" ? 24 : 0,
      sides: shape === "polygon" ? 6 : undefined,
    },
  };
}

export function createRasterLayer(
  doc: StudioDocument,
  options?: {
    readonly name?: string;
    readonly imageDataUrl?: string;
    readonly width?: number;
    readonly height?: number;
    readonly x?: number;
    readonly y?: number;
  },
): StudioLayer {
  const w = options?.width ?? doc.width;
  const h = options?.height ?? doc.height;
  return {
    id: makeId("lyr"),
    name: options?.name ?? "Pixel Layer",
    kind: "raster",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: {
      x: options?.x ?? Math.round((doc.width - w) / 2),
      y: options?.y ?? Math.round((doc.height - h) / 2),
      width: w,
      height: h,
      rotation: 0,
      flipX: false,
      flipY: false,
    },
    ...(options?.imageDataUrl ? { imageDataUrl: options.imageDataUrl } : {}),
  };
}

export function createAdjustmentLayer(
  doc: StudioDocument,
  kind: AdjustmentKind,
  overrides?: Partial<AdjustmentLayerData>,
): StudioLayer {
  const defaults: Record<AdjustmentKind, AdjustmentLayerData> = {
    exposure: { kind: "exposure", exposure: 0, contrast: 0, gamma: 1 },
    "hue-saturation": { kind: "hue-saturation", hue: 0, saturation: 0, lightness: 0 },
    levels: { kind: "levels", blackPoint: 0, midtone: 1, whitePoint: 1, outBlack: 0, outWhite: 1 },
    curves: {
      kind: "curves",
      curvePoints: [
        [0, 0],
        [0.25, 0.25],
        [0.5, 0.5],
        [0.75, 0.75],
        [1, 1],
      ],
    },
    "color-balance": { kind: "color-balance", cyanRed: 0, magentaGreen: 0, yellowBlue: 0 },
    "black-white": { kind: "black-white" },
    "gradient-map": { kind: "gradient-map", shadowColor: "#1b1464", highlightColor: "#ffd32a" },
    invert: { kind: "invert" },
  };
  const labels: Record<AdjustmentKind, string> = {
    exposure: "Exposure / Contrast",
    "hue-saturation": "Hue / Saturation",
    levels: "Levels",
    curves: "Curves",
    "color-balance": "Color Balance",
    "black-white": "Black & White",
    "gradient-map": "Gradient Map",
    invert: "Invert",
  };
  return {
    id: makeId("adj"),
    name: labels[kind],
    kind: "adjustment",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: { x: 0, y: 0, width: doc.width, height: doc.height, rotation: 0, flipX: false, flipY: false },
    adjustment: { ...defaults[kind], ...overrides },
  };
}

export function createFilterLayer(
  doc: StudioDocument,
  kind: FilterKind,
  overrides?: Partial<FilterLayerData>,
): StudioLayer {
  const defaults: Record<FilterKind, FilterLayerData> = {
    "gaussian-blur": { kind: "gaussian-blur", radius: 8, amount: 1 },
    "motion-blur": { kind: "motion-blur", radius: 14, angle: 0, amount: 1 },
    sharpen: { kind: "sharpen", radius: 2, amount: 0.8 },
    grain: { kind: "grain", amount: 0.45 },
    vignette: { kind: "vignette", amount: 0.6, softness: 0.55 },
    bloom: { kind: "bloom", radius: 14, amount: 0.65, threshold: 0.65 },
    "rgb-split": { kind: "rgb-split", radius: 6, angle: 0, amount: 1 },
  };
  const labels: Record<FilterKind, string> = {
    "gaussian-blur": "Gaussian Blur",
    "motion-blur": "Motion Blur",
    sharpen: "Sharpen",
    grain: "Film Grain",
    vignette: "Vignette",
    bloom: "Bloom / Glow",
    "rgb-split": "RGB Split",
  };
  return {
    id: makeId("flt"),
    name: labels[kind],
    kind: "filter",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: { x: 0, y: 0, width: doc.width, height: doc.height, rotation: 0, flipX: false, flipY: false },
    filter: { ...defaults[kind], ...overrides },
  };
}

export function createGroupLayer(doc: StudioDocument, name = "Group"): StudioLayer {
  return {
    id: makeId("grp"),
    name,
    kind: "group",
    parentId: null,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    clippingMask: false,
    transform: { x: 0, y: 0, width: doc.width, height: doc.height, rotation: 0, flipX: false, flipY: false },
    collapsed: false,
  };
}

export function deleteLayer(doc: StudioDocument, layerId: string): StudioDocument {
  const toDelete = new Set<string>([layerId]);
  // Cascade delete children if deleting a group
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const l of doc.layers) {
      if (l.parentId && toDelete.has(l.parentId) && !toDelete.has(l.id)) {
        toDelete.add(l.id);
        expanded = true;
      }
    }
  }
  const layers = doc.layers.filter((l) => !toDelete.has(l.id));
  const activeLayerId =
    doc.activeLayerId && !toDelete.has(doc.activeLayerId)
      ? doc.activeLayerId
      : (layers[layers.length - 1]?.id ?? null);
  return {
    ...doc,
    layers,
    activeLayerId,
    selectedLayerIds: activeLayerId ? [activeLayerId] : [],
    updatedAt: new Date().toISOString(),
  };
}

export function duplicateLayer(doc: StudioDocument, layerId: string): StudioDocument {
  const idx = doc.layers.findIndex((l) => l.id === layerId);
  if (idx < 0) return doc;
  const orig = doc.layers[idx]!;
  const copy: StudioLayer = {
    ...orig,
    id: makeId("lyr"),
    name: `${orig.name} copy`,
    transform: {
      ...orig.transform,
      x: orig.transform.x + (orig.kind === "raster" || orig.kind === "shape" || orig.kind === "text" ? 16 : 0),
      y: orig.transform.y + (orig.kind === "raster" || orig.kind === "shape" || orig.kind === "text" ? 16 : 0),
    },
  };
  return addLayer(doc, copy, idx + 1);
}

export function reorderLayer(
  doc: StudioDocument,
  sourceId: string,
  targetId: string,
  position: "above" | "below",
): StudioDocument {
  if (sourceId === targetId) return doc;
  const fromIdx = doc.layers.findIndex((l) => l.id === sourceId);
  if (fromIdx < 0) return doc;
  const next = [...doc.layers];
  const [moved] = next.splice(fromIdx, 1);
  if (!moved) return doc;
  const targetIdx = next.findIndex((l) => l.id === targetId);
  if (targetIdx < 0) return doc;
  const insertAt = position === "above" ? targetIdx + 1 : targetIdx;
  next.splice(insertAt, 0, moved);
  return { ...doc, layers: next, updatedAt: new Date().toISOString() };
}

export function alignLayerToCanvas(
  doc: StudioDocument,
  layerId: string,
  axis: "left" | "center-x" | "right" | "top" | "center-y" | "bottom",
): StudioDocument {
  return updateLayer(doc, layerId, (layer) => {
    const t = layer.transform;
    const next: LayerTransform = {
      ...t,
      x:
        axis === "left"
          ? 0
          : axis === "center-x"
            ? Math.round((doc.width - t.width) / 2)
            : axis === "right"
              ? doc.width - t.width
              : t.x,
      y:
        axis === "top"
          ? 0
          : axis === "center-y"
            ? Math.round((doc.height - t.height) / 2)
            : axis === "bottom"
              ? doc.height - t.height
              : t.y,
    };
    return { ...layer, transform: next };
  });
}

export function cropDocument(
  doc: StudioDocument,
  rect: { readonly x: number; readonly y: number; readonly width: number; readonly height: number },
): StudioDocument {
  const x = Math.round(rect.x);
  const y = Math.round(rect.y);
  const width = Math.max(16, Math.round(rect.width));
  const height = Math.max(16, Math.round(rect.height));
  return {
    ...doc,
    width,
    height,
    layers: doc.layers.map((layer) =>
      layer.kind === "adjustment" || layer.kind === "filter" || layer.kind === "group"
        ? { ...layer, transform: { ...layer.transform, width, height } }
        : {
            ...layer,
            transform: {
              ...layer.transform,
              x: layer.transform.x - x,
              y: layer.transform.y - y,
            },
          },
    ),
    updatedAt: new Date().toISOString(),
  };
}

export interface SnapGuide {
  readonly axis: "x" | "y";
  readonly position: number;
}

export function computeSnapPosition(
  doc: StudioDocument,
  layerId: string,
  proposedX: number,
  proposedY: number,
  width: number,
  height: number,
  threshold = 6,
): { readonly x: number; readonly y: number; readonly guides: ReadonlyArray<SnapGuide> } {
  const xTargets = [0, doc.width / 2, doc.width];
  const yTargets = [0, doc.height / 2, doc.height];
  for (const other of doc.layers) {
    if (other.id === layerId || !other.visible) continue;
    if (other.kind === "adjustment" || other.kind === "filter" || other.kind === "group") continue;
    const t = other.transform;
    xTargets.push(t.x, t.x + t.width / 2, t.x + t.width);
    yTargets.push(t.y, t.y + t.height / 2, t.y + t.height);
  }

  let bestX = proposedX;
  let bestDx = threshold + 1;
  let snapGuideX: SnapGuide | null = null;
  for (const edgeOffset of [0, width / 2, width]) {
    const edge = proposedX + edgeOffset;
    for (const target of xTargets) {
      const dx = Math.abs(edge - target);
      if (dx < bestDx) {
        bestDx = dx;
        bestX = target - edgeOffset;
        snapGuideX = { axis: "x", position: target };
      }
    }
  }

  let bestY = proposedY;
  let bestDy = threshold + 1;
  let snapGuideY: SnapGuide | null = null;
  for (const edgeOffset of [0, height / 2, height]) {
    const edge = proposedY + edgeOffset;
    for (const target of yTargets) {
      const dy = Math.abs(edge - target);
      if (dy < bestDy) {
        bestDy = dy;
        bestY = target - edgeOffset;
        snapGuideY = { axis: "y", position: target };
      }
    }
  }

  const guides: Array<SnapGuide> = [];
  if (snapGuideX && bestDx <= threshold) guides.push(snapGuideX);
  if (snapGuideY && bestDy <= threshold) guides.push(snapGuideY);
  return {
    x: bestDx <= threshold ? Math.round(bestX) : Math.round(proposedX),
    y: bestDy <= threshold ? Math.round(bestY) : Math.round(proposedY),
    guides,
  };
}

export interface DocumentHistoryStack {
  readonly past: ReadonlyArray<StudioDocument>;
  readonly present: StudioDocument;
  readonly future: ReadonlyArray<StudioDocument>;
}

const MAX_HISTORY_ENTRIES = 60;

export function createHistoryStack(initial: StudioDocument): DocumentHistoryStack {
  return { past: [], present: initial, future: [] };
}

export function pushHistory(
  stack: DocumentHistoryStack,
  next: StudioDocument,
): DocumentHistoryStack {
  if (next === stack.present) return stack;
  const past = [...stack.past, stack.present].slice(-MAX_HISTORY_ENTRIES);
  return { past, present: next, future: [] };
}

export function undoHistory(stack: DocumentHistoryStack): DocumentHistoryStack {
  if (stack.past.length === 0) return stack;
  const previous = stack.past[stack.past.length - 1]!;
  return {
    past: stack.past.slice(0, -1),
    present: previous,
    future: [stack.present, ...stack.future].slice(0, MAX_HISTORY_ENTRIES),
  };
}

export function redoHistory(stack: DocumentHistoryStack): DocumentHistoryStack {
  if (stack.future.length === 0) return stack;
  const next = stack.future[0]!;
  return {
    past: [...stack.past, stack.present].slice(-MAX_HISTORY_ENTRIES),
    present: next,
    future: stack.future.slice(1),
  };
}

export function setLayerEffects(
  doc: StudioDocument,
  layerId: string,
  patch: Partial<LayerEffectsData>,
): StudioDocument {
  return updateLayer(doc, layerId, (layer) => ({
    ...layer,
    effects: { ...(layer.effects ?? {}), ...patch },
  }));
}

export function setLayerBlendMode(
  doc: StudioDocument,
  layerId: string,
  blendMode: BlendMode,
): StudioDocument {
  return updateLayer(doc, layerId, (layer) => ({ ...layer, blendMode }));
}

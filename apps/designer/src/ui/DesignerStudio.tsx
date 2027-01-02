import { useCallback, useEffect, useRef, useState } from "react";
import { removeLayerBackground } from "../engine/backgroundRemoval";
import {
  addLayer,
  alignLayerToCanvas,
  createAdjustmentLayer,
  createBlankDocument,
  createFilterLayer,
  createGroupLayer,
  createHistoryStack,
  createRasterLayer,
  createShapeLayer,
  createTextLayer,
  cropDocument,
  deleteLayer,
  duplicateLayer,
  getActiveLayer,
  pushHistory,
  redoHistory,
  reorderLayer,
  setLayerBlendMode,
  undoHistory,
  updateLayer,
  type DocumentHistoryStack,
} from "../engine/documentStore";
import { renderExportBlob } from "../engine/exportEngine";
import {
  applyContentAwareFill,
  createMaskDataUrl,
  loadSurfaceFromDataUrl,
} from "../engine/pixelOps";
import { importPsdBuffer } from "../engine/psdCodec";
import type {
  AdjustmentKind,
  BlendMode,
  BrushSettings,
  FilterKind,
  ProjectSummary,
  SelectionState,
  ShapeKind,
  StudioDocument,
  StudioLayer,
  StudioToolId,
} from "../types/document";
import { CanvasViewport, type CropRect } from "./CanvasViewport";
import { ExportDialog } from "./ExportDialog";
import {
  consumePendingImportImage,
  consumePendingOpenProject,
  getDesignerSdk,
  notifyProjectsChanged,
  registerLiveCanvasAction,
  subscribeImportImage,
  subscribeProjectSelect,
} from "./hostKit";
import { NewProjectDialog } from "./NewProjectDialog";
import { RightInspector } from "./RightInspector";
import { ToolRail } from "./ToolRail";
import { TopContextBar } from "./TopContextBar";

const DEFAULT_BRUSH: BrushSettings = {
  preset: "airbrush",
  size: 28,
  hardness: 0.75,
  opacity: 0.9,
  smoothing: 0.35,
  color: "#ffffff",
  secondaryColor: "#000000",
};

const TOOL_SHORTCUTS: Record<string, StudioToolId> = {
  v: "move",
  m: "marquee-rect",
  l: "lasso",
  w: "magic-wand",
  c: "crop",
  b: "brush",
  e: "eraser",
  j: "spot-heal",
  s: "clone-stamp",
  r: "blur",
  g: "gradient",
  u: "shape",
  t: "text",
  i: "eyedropper",
  h: "hand",
  z: "zoom",
};

const MAX_IMPORT_DIMENSION = 1920;
const MAX_ASSET_DATA_URL_CHARS = 640_000;

function loadImageElement(dataUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function canvasHasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  try {
    const stepX = Math.max(1, Math.floor(width / 32));
    const stepY = Math.max(1, Math.floor(height / 32));
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let y = 0; y < height; y += stepY) {
      for (let x = 0; x < width; x += stepX) {
        if (data[(y * width + x) * 4 + 3]! < 250) {
          return true;
        }
      }
    }
  } catch {
    return false;
  }
  return false;
}

async function prepareImageForCanvas(
  rawDataUrl: string,
): Promise<{ readonly dataUrl: string; readonly width: number; readonly height: number }> {
  const img = await loadImageElement(rawDataUrl);
  if (!img || !img.naturalWidth || !img.naturalHeight) {
    return { dataUrl: rawDataUrl, width: 800, height: 600 };
  }
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const needsResize = natW > MAX_IMPORT_DIMENSION || natH > MAX_IMPORT_DIMENSION;
  if (!needsResize && rawDataUrl.length <= MAX_ASSET_DATA_URL_CHARS) {
    return { dataUrl: rawDataUrl, width: natW, height: natH };
  }

  let scale = needsResize ? Math.min(MAX_IMPORT_DIMENSION / natW, MAX_IMPORT_DIMENSION / natH) : 1;
  const canvas = document.createElement("canvas");
  let w = Math.max(16, Math.round(natW * scale));
  let h = Math.max(16, Math.round(natH * scale));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl: rawDataUrl, width: natW, height: natH };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const hasAlpha = canvasHasTransparency(ctx, w, h);

  // Try WebP first (supports alpha + high compression), then JPEG for opaque, then downscaled PNG
  let encoded = hasAlpha ? canvas.toDataURL("image/webp", 0.9) : canvas.toDataURL("image/jpeg", 0.88);
  if (encoded.length > MAX_ASSET_DATA_URL_CHARS) {
    for (const quality of [0.8, 0.72, 0.62]) {
      const candidate = hasAlpha
        ? canvas.toDataURL("image/webp", quality)
        : canvas.toDataURL("image/jpeg", quality);
      encoded = candidate;
      if (encoded.length <= MAX_ASSET_DATA_URL_CHARS) break;
    }
  }
  while (encoded.length > MAX_ASSET_DATA_URL_CHARS && Math.max(w, h) > 640) {
    scale *= 0.75;
    w = Math.max(16, Math.round(natW * scale));
    h = Math.max(16, Math.round(natH * scale));
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    encoded = hasAlpha ? canvas.toDataURL("image/webp", 0.75) : canvas.toDataURL("image/jpeg", 0.78);
  }
  return { dataUrl: encoded, width: w, height: h };
}

function assetDataSignature(dataUrl: string): string {
  return `${dataUrl.length}:${dataUrl.slice(0, 48)}:${dataUrl.slice(-32)}`;
}

const uploadedAssetCache = new Map<string, string>();

const LAST_PROJECT_STORAGE_KEY = "sandbox.designer:lastProjectId:v1";

function readLastProjectId(): string | null {
  try {
    return window.localStorage.getItem(LAST_PROJECT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLastProjectId(projectId: string): void {
  try {
    window.localStorage.setItem(LAST_PROJECT_STORAGE_KEY, projectId);
  } catch {
    // Ignore storage errors.
  }
}

interface CachedDesignerSession {
  readonly history: DocumentHistoryStack;
  readonly activeTool: StudioToolId;
  readonly zoom: number;
  readonly pan: { readonly x: number; readonly y: number };
  readonly dirty: boolean;
}

let cachedDesignerSession: CachedDesignerSession | null = null;
let inFlightPersistPromise: Promise<void> = Promise.resolve();

export function DesignerStudio() {
  const [history, setHistory] = useState<DocumentHistoryStack>(() =>
    cachedDesignerSession
      ? cachedDesignerSession.history
      : createHistoryStack(createBlankDocument({ title: "Untitled Canvas", width: 1200, height: 800 })),
  );
  const doc = history.present;
  const docRef = useRef(doc);
  docRef.current = doc;

  const [projects, setProjects] = useState<ReadonlyArray<ProjectSummary>>([]);
  const [activeTool, setActiveTool] = useState<StudioToolId>(
    () => cachedDesignerSession?.activeTool ?? "move",
  );
  const [brush, setBrush] = useState<BrushSettings>(DEFAULT_BRUSH);
  const [shapeKind, setShapeKind] = useState<ShapeKind>("rounded-rect");
  const [wandTolerance, setWandTolerance] = useState(32);
  const [editingMaskLayerId, setEditingMaskLayerId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(() => cachedDesignerSession?.zoom ?? 0.65);
  const [pan, setPan] = useState(() => cachedDesignerSession?.pan ?? { x: 0, y: 0 });
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removingBg, setRemovingBg] = useState(false);
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const loadedOnceRef = useRef(Boolean(cachedDesignerSession));
  const dirtyRef = useRef(Boolean(cachedDesignerSession?.dirty));

  // Keep module-level session snapshot synced so switching tabs/threads never loses edits or undo stack
  useEffect(() => {
    cachedDesignerSession = {
      history,
      activeTool,
      zoom,
      pan,
      dirty: dirtyRef.current,
    };
  }, [history, activeTool, zoom, pan]);

  const commitUpdate = useCallback((updater: (prevDoc: StudioDocument) => StudioDocument) => {
    dirtyRef.current = true;
    setHistory((prev) => {
      const next = updater(prev.present);
      docRef.current = next;
      const updated = pushHistory(prev, next);
      if (cachedDesignerSession) {
        cachedDesignerSession = { ...cachedDesignerSession, history: updated, dirty: true };
      }
      return updated;
    });
  }, []);

  const commit = useCallback((next: StudioDocument) => {
    dirtyRef.current = true;
    docRef.current = next;
    setHistory((prev) => {
      const updated = pushHistory(prev, next);
      if (cachedDesignerSession) {
        cachedDesignerSession = { ...cachedDesignerSession, history: updated, dirty: true };
      }
      return updated;
    });
  }, []);

  const replaceLive = useCallback((next: StudioDocument) => {
    dirtyRef.current = true;
    docRef.current = next;
    setHistory((prev) => {
      const updated = { ...prev, present: next };
      if (cachedDesignerSession) {
        cachedDesignerSession = { ...cachedDesignerSession, history: updated, dirty: true };
      }
      return updated;
    });
  }, []);

  const persistDocument = useCallback(async (target: StudioDocument) => {
    const sdk = getDesignerSdk();
    if (!sdk?.http) return;
    dirtyRef.current = false;
    if (cachedDesignerSession) {
      cachedDesignerSession = { ...cachedDesignerSession, dirty: false };
    }
    writeLastProjectId(target.id);
    setSaving(true);
    const run = async () => {
      try {
        const uploadAsset = async (
          layerId: string,
          kind: "image" | "mask",
          dataUrl: string,
        ): Promise<string | null> => {
          const cacheKey = `${target.id}:${layerId}:${kind}:${assetDataSignature(dataUrl)}`;
          const cached = uploadedAssetCache.get(cacheKey);
          if (cached) return cached;
          const uploadRes = await sdk.http!
            .fetch("/projects/asset", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                projectId: target.id,
                layerId,
                kind,
                dataUrl,
              }),
            })
            .catch(() => null);
          if (!uploadRes?.ok) return null;
          const payload = (await uploadRes.json().catch(() => null)) as {
            readonly ok?: boolean;
            readonly file?: string;
          } | null;
          if (payload?.ok && payload.file) {
            uploadedAssetCache.set(cacheKey, payload.file);
            return payload.file;
          }
          return null;
        };

        const serializedLayers: Array<Record<string, unknown>> = [];
        for (const layer of target.layers) {
          const copy: Record<string, unknown> = { ...layer };
          if (typeof layer.imageDataUrl === "string" && layer.imageDataUrl.startsWith("data:image/")) {
            const uploadedFile = await uploadAsset(layer.id, "image", layer.imageDataUrl);
            if (uploadedFile) {
              copy.imageFile = uploadedFile;
              delete copy.imageDataUrl;
            }
          }
          if (layer.mask && typeof layer.mask.imageDataUrl === "string" && layer.mask.imageDataUrl.startsWith("data:image/")) {
            const maskCopy: Record<string, unknown> = { ...layer.mask };
            const uploadedMask = await uploadAsset(layer.id, "mask", layer.mask.imageDataUrl);
            if (uploadedMask) {
              maskCopy.imageFile = uploadedMask;
              delete maskCopy.imageDataUrl;
            }
            copy.mask = maskCopy;
          }
          serializedLayers.push(copy);
        }

        const res = await sdk.http!.fetch("/projects", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ project: { ...target, layers: serializedLayers } }),
        });
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            readonly projects?: ReadonlyArray<ProjectSummary>;
          } | null;
          if (Array.isArray(data?.projects)) {
            setProjects(data.projects);
            notifyProjectsChanged();
          }
        }
      } finally {
        setSaving(false);
      }
    };
    const nextChain = inFlightPersistPromise.then(run, run);
    inFlightPersistPromise = nextChain;
    await nextChain;
  }, []);

  // Debounced auto-save to .comp folder (only when actually edited)
  useEffect(() => {
    if (!dirtyRef.current) return;
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void persistDocument(doc);
    }, 500);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [doc, persistDocument]);

  // Flush any pending unsaved edits on unmount, tab hide, or window unload
  useEffect(() => {
    const flushNow = () => {
      if (!dirtyRef.current) return;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      void persistDocument(docRef.current);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flushNow();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("beforeunload", flushNow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("beforeunload", flushNow);
      flushNow();
    };
  }, [persistDocument]);

  const openProjectById = useCallback(async (projectId: string) => {
    const sdk = getDesignerSdk();
    if (!sdk?.http) return;
    await inFlightPersistPromise;
    const res = await sdk.http.fetch(`/project?id=${encodeURIComponent(projectId)}`).catch(() => null);
    if (!res?.ok) return;
    const payload = (await res.json().catch(() => null)) as { readonly project?: StudioDocument } | null;
    if (payload?.project) {
      dirtyRef.current = false;
      docRef.current = payload.project;
      writeLastProjectId(payload.project.id);
      const nextHistory = createHistoryStack(payload.project);
      setHistory(nextHistory);
      cachedDesignerSession = {
        history: nextHistory,
        activeTool: cachedDesignerSession?.activeTool ?? "move",
        zoom: cachedDesignerSession?.zoom ?? 0.65,
        pan: { x: 0, y: 0 },
        dirty: false,
      };
      setSelection(null);
      setCropRect(null);
      setEditingMaskLayerId(null);
      setPan({ x: 0, y: 0 });
    }
  }, []);

  const importImageDataUrl = useCallback(
    async (title: string, rawDataUrl: string) => {
      const { dataUrl, width, height } = await prepareImageForCanvas(rawDataUrl);
      commitUpdate((current) => {
        const existingRasterCount = current.layers.filter((l) => l.kind === "raster").length;
        const maxFill = existingRasterCount === 0 ? 0.9 : 0.72;
        const fitScale = Math.min(
          1,
          (current.width * maxFill) / Math.max(1, width),
          (current.height * maxFill) / Math.max(1, height),
        );
        const layerW = Math.max(16, Math.round(width * fitScale));
        const layerH = Math.max(16, Math.round(height * fitScale));
        const baseX = Math.round((current.width - layerW) / 2);
        const baseY = Math.round((current.height - layerH) / 2);
        const stagger = (existingRasterCount % 6) * 32;
        const x = Math.max(0, Math.min(Math.max(0, current.width - layerW), baseX + stagger));
        const y = Math.max(0, Math.min(Math.max(0, current.height - layerH), baseY + stagger));
        const layer = createRasterLayer(current, {
          name: title,
          imageDataUrl: dataUrl,
          width: layerW,
          height: layerH,
          x,
          y,
        });
        return addLayer(current, layer);
      });
    },
    [commitUpdate],
  );

  // Initial load + pending sidebar project / chat image import
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await inFlightPersistPromise;
      const sdk = getDesignerSdk();
      if (sdk?.http) {
        const res = await sdk.http.fetch("/projects").catch(() => null);
        if (res?.ok && !cancelled) {
          const data = (await res.json().catch(() => null)) as {
            readonly projects?: ReadonlyArray<ProjectSummary>;
          } | null;
          const list = Array.isArray(data?.projects) ? data.projects : [];
          setProjects(list);
          const pendingId = consumePendingOpenProject();
          if (pendingId && list.some((p) => p.id === pendingId)) {
            await openProjectById(pendingId);
          } else if (!cachedDesignerSession) {
            const lastId = readLastProjectId();
            const targetId =
              lastId && list.some((p) => p.id === lastId) ? lastId : (list[0]?.id ?? null);
            if (targetId) {
              await openProjectById(targetId);
            }
          }
        }
      }
      if (!cancelled) {
        loadedOnceRef.current = true;
        const pendingImg = consumePendingImportImage();
        if (pendingImg) {
          await importImageDataUrl(pendingImg.title, pendingImg.dataUrl);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openProjectById, importImageDataUrl]);

  // Subscribe to sidebar project selections & chat image imports
  useEffect(() => {
    const unsubProj = subscribeProjectSelect((id) => void openProjectById(id));
    const unsubImg = subscribeImportImage((payload) => void importImageDataUrl(payload.title, payload.dataUrl));
    return () => {
      unsubProj();
      unsubImg();
    };
  }, [openProjectById, importImageDataUrl]);

  // Register live canvas sdk.actions for AI agents
  useEffect(() => {
    const disposers = [
      registerLiveCanvasAction("get-project", async () => {
        const d = docRef.current;
        return {
          ok: true,
          project: {
            id: d.id,
            title: d.title,
            width: d.width,
            height: d.height,
            activeLayerId: d.activeLayerId,
            layers: d.layers.map((l) => ({
              id: l.id,
              name: l.name,
              kind: l.kind,
              visible: l.visible,
              opacity: l.opacity,
              blendMode: l.blendMode,
              transform: l.transform,
              hasMask: Boolean(l.mask?.enabled),
            })),
          },
        };
      }),
      registerLiveCanvasAction("new-project", async (raw) => {
        const input = (raw ?? {}) as { title?: string; width?: number; height?: number; backgroundColor?: string };
        const next = createBlankDocument(input);
        setHistory(createHistoryStack(next));
        await persistDocument(next);
        return { ok: true, id: next.id, title: next.title, width: next.width, height: next.height };
      }),
      registerLiveCanvasAction("add-text", async (raw) => {
        const input = (raw ?? {}) as { text?: string; fontSize?: number; color?: string; x?: number; y?: number };
        const layer = createTextLayer(docRef.current, input);
        commit(addLayer(docRef.current, layer));
        return { ok: true, layerId: layer.id, name: layer.name };
      }),
      registerLiveCanvasAction("add-shape", async (raw) => {
        const input = (raw ?? {}) as { shape?: ShapeKind; fill?: string; x?: number; y?: number; width?: number; height?: number };
        const layer = createShapeLayer(docRef.current, input.shape ?? "rounded-rect", input);
        commit(addLayer(docRef.current, layer));
        return { ok: true, layerId: layer.id, name: layer.name };
      }),
      registerLiveCanvasAction("add-adjustment", async (raw) => {
        const input = (raw ?? {}) as { kind?: AdjustmentKind; exposure?: number; contrast?: number; saturation?: number; hue?: number };
        const layer = createAdjustmentLayer(docRef.current, input.kind ?? "exposure", input);
        commit(addLayer(docRef.current, layer));
        return { ok: true, layerId: layer.id, name: layer.name };
      }),
      registerLiveCanvasAction("add-filter", async (raw) => {
        const input = (raw ?? {}) as { kind?: FilterKind; radius?: number; amount?: number };
        const layer = createFilterLayer(docRef.current, input.kind ?? "gaussian-blur", input);
        commit(addLayer(docRef.current, layer));
        return { ok: true, layerId: layer.id, name: layer.name };
      }),
      registerLiveCanvasAction("set-blend-mode", async (raw) => {
        const input = (raw ?? {}) as { layerId?: string; blendMode?: BlendMode; opacity?: number };
        const id = input.layerId ?? docRef.current.activeLayerId;
        if (!id) return { ok: false, error: "No active layer" };
        let next = docRef.current;
        if (input.blendMode) next = setLayerBlendMode(next, id, input.blendMode);
        if (typeof input.opacity === "number") {
          next = updateLayer(next, id, (l) => ({ ...l, opacity: Math.max(0, Math.min(1, input.opacity!)) }));
        }
        commit(next);
        return { ok: true, layerId: id };
      }),
      registerLiveCanvasAction("export-png", async (raw) => {
        const input = (raw ?? {}) as { scale?: number };
        const res = await renderExportBlob(docRef.current, {
          format: "png",
          quality: 1,
          scale: input.scale ?? 1,
        });
        return { ok: true, width: res.width, height: res.height, bytes: res.blob.size, dataUrl: res.dataUrl };
      }),
    ];
    return () => {
      for (const dispose of disposers) dispose();
    };
  }, [commit, persistDocument]);

  // Photoshop-style keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === "z" && !e.shiftKey) {
        e.preventDefault();
        setHistory((h) => undoHistory(h));
        return;
      }
      if ((mod && key === "z" && e.shiftKey) || (mod && key === "y")) {
        e.preventDefault();
        setHistory((h) => redoHistory(h));
        return;
      }
      if (mod && key === "0") {
        e.preventDefault();
        setZoom(0.65);
        setPan({ x: 0, y: 0 });
        return;
      }
      if (mod && key === "d") {
        e.preventDefault();
        setSelection(null);
        return;
      }
      if (!mod && !e.altKey) {
        if (key === "f") {
          e.preventDefault();
          setFullscreen((prev) => !prev);
          return;
        }
        if (key === "escape" && fullscreen) {
          setFullscreen(false);
          return;
        }
        if (key === "d") {
          setBrush((b) => ({ ...b, color: "#ffffff", secondaryColor: "#000000" }));
          return;
        }
        if (key === "x") {
          setBrush((b) => ({ ...b, color: b.secondaryColor, secondaryColor: b.color }));
          return;
        }
        if (key === "[") {
          setBrush((b) => ({ ...b, size: Math.max(2, b.size - 6) }));
          return;
        }
        if (key === "]") {
          setBrush((b) => ({ ...b, size: Math.min(240, b.size + 6) }));
          return;
        }
        if (key === "backspace" || key === "delete") {
          const active = getActiveLayer(docRef.current);
          if (active && docRef.current.layers.length > 1) {
            e.preventDefault();
            commit(deleteLayer(docRef.current, active.id));
          }
          return;
        }
        const tool = TOOL_SHORTCUTS[key];
        if (tool) {
          setActiveTool(tool);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commit, fullscreen]);

  // Paste images directly from clipboard (Ctrl+V / Cmd+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: Array<File> = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) imageFiles.push(f);
        }
      }
      if (imageFiles.length === 0) return;
      e.preventDefault();
      void (async () => {
        for (const [idx, file] of imageFiles.entries()) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ""));
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
          });
          const label =
            file.name && file.name !== "image.png"
              ? file.name.replace(/\.[^.]+$/, "")
              : `Pasted Image ${idx + 1}`;
          await importImageDataUrl(label, dataUrl);
        }
      })();
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [importImageDataUrl]);

  const handleImportFiles = async (files: FileList | ReadonlyArray<File>) => {
    for (const file of Array.from(files)) {
      if (file.name.toLowerCase().endsWith(".psd")) {
        const buffer = await file.arrayBuffer();
        const importedDoc = importPsdBuffer(buffer, file.name);
        setHistory(createHistoryStack(importedDoc));
        setPan({ x: 0, y: 0 });
        await persistDocument(importedDoc);
      } else if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ""));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
        await importImageDataUrl(file.name.replace(/\.[^.]+$/, ""), dataUrl);
      }
    }
  };

  const ensurePaintableLayer = () => {
    const current = docRef.current;
    if (editingMaskLayerId) {
      const targetLayer = current.layers.find((l) => l.id === editingMaskLayerId);
      if (targetLayer?.mask) {
        return {
          layerId: targetLayer.id,
          dataUrl: targetLayer.mask.imageDataUrl,
          width: current.width,
          height: current.height,
          offsetX: 0,
          offsetY: 0,
          isMask: true,
        };
      }
    }
    const active = getActiveLayer(current);
    if (active && active.kind === "raster" && !active.locked) {
      return {
        layerId: active.id,
        dataUrl: active.imageDataUrl,
        width: active.transform.width,
        height: active.transform.height,
        offsetX: active.transform.x,
        offsetY: active.transform.y,
        isMask: false,
      };
    }
    // Auto-create a full-canvas raster paint layer
    const newLayer = createRasterLayer(current, {
      name: "Paint Layer",
      width: current.width,
      height: current.height,
      x: 0,
      y: 0,
    });
    const nextDoc = addLayer(current, newLayer);
    commit(nextDoc);
    return {
      layerId: newLayer.id,
      dataUrl: undefined,
      width: current.width,
      height: current.height,
      offsetX: 0,
      offsetY: 0,
      isMask: false,
    };
  };

  const handleRemoveBackground = async () => {
    const active = getActiveLayer(doc);
    if (!active || active.kind !== "raster" || !active.imageDataUrl) return;
    setRemovingBg(true);
    try {
      const nextUrl = await removeLayerBackground(
        active.imageDataUrl,
        active.transform.width,
        active.transform.height,
      );
      commit(updateLayer(doc, active.id, (l) => ({ ...l, imageDataUrl: nextUrl })));
    } finally {
      setRemovingBg(false);
    }
  };

  const handleContentAwareFill = async () => {
    if (!selection) return;
    const active = getActiveLayer(doc);
    if (!active || active.kind !== "raster" || !active.imageDataUrl) return;
    const surface = await loadSurfaceFromDataUrl(
      active.imageDataUrl,
      active.transform.width,
      active.transform.height,
    );
    applyContentAwareFill(surface, {
      ...selection,
      bounds: {
        x: selection.bounds.x - active.transform.x,
        y: selection.bounds.y - active.transform.y,
        width: selection.bounds.width,
        height: selection.bounds.height,
      },
    });
    commit(
      updateLayer(doc, active.id, (l) => ({
        ...l,
        imageDataUrl: surface.canvas.toDataURL("image/png"),
      })),
    );
  };

  return (
    <div className={`sd-root ${fullscreen ? "is-fullscreen" : ""}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.psd"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = "";
          if (picked.length > 0) void handleImportFiles(picked);
        }}
      />

      {!fullscreen ? (
        <TopContextBar
          doc={doc}
          projects={projects}
          activeTool={activeTool}
          brush={brush}
          shapeKind={shapeKind}
          wandTolerance={wandTolerance}
          zoom={zoom}
          canUndo={history.past.length > 0}
          canRedo={history.future.length > 0}
          fullscreen={fullscreen}
          saving={saving}
          hasCropRect={cropRect !== null}
          hasSelection={selection !== null}
          onSelectProject={(id) => void openProjectById(id)}
          onRenameTitle={(title) => replaceLive({ ...doc, title })}
          onNewProject={() => setNewDialogOpen(true)}
          onImportFiles={() => fileInputRef.current?.click()}
          onUndo={() => setHistory((h) => undoHistory(h))}
          onRedo={() => setHistory((h) => redoHistory(h))}
          onChangeBrush={(patch) => setBrush((b) => ({ ...b, ...patch }))}
          onChangeShapeKind={setShapeKind}
          onChangeWandTolerance={setWandTolerance}
          onAlign={(axis) => {
            if (doc.activeLayerId) commit(alignLayerToCanvas(doc, doc.activeLayerId, axis));
          }}
          onFlip={(axis) => {
            if (!doc.activeLayerId) return;
            commit(
              updateLayer(doc, doc.activeLayerId, (l) => ({
                ...l,
                transform: {
                  ...l.transform,
                  flipX: axis === "x" ? !l.transform.flipX : l.transform.flipX,
                  flipY: axis === "y" ? !l.transform.flipY : l.transform.flipY,
                },
              })),
            );
          }}
          onApplyCrop={() => {
            if (cropRect && cropRect.width >= 16 && cropRect.height >= 16) {
              commit(cropDocument(doc, cropRect));
            }
            setCropRect(null);
            setActiveTool("move");
          }}
          onCancelCrop={() => {
            setCropRect(null);
            setActiveTool("move");
          }}
          onClearSelection={() => setSelection(null)}
          onInvertSelection={() => {
            if (!selection) return;
            // Invert by selecting full canvas minus current box (toggle convenience)
            setSelection({
              kind: "rect",
              bounds: { x: 0, y: 0, width: doc.width, height: doc.height },
              feather: 0,
            });
          }}
          onContentAwareFill={() => void handleContentAwareFill()}
          onRemoveBackground={() => void handleRemoveBackground()}
          removingBg={removingBg}
          onZoom={setZoom}
          onZoomFit={() => {
            setZoom(0.65);
            setPan({ x: 0, y: 0 });
          }}
          onToggleFullscreen={() => setFullscreen((f) => !f)}
          onOpenExport={() => setExportDialogOpen(true)}
        />
      ) : null}

      <div className="sd-main">
        {!fullscreen ? (
          <ToolRail
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            brush={brush}
            onChangeBrush={(patch) => setBrush((b) => ({ ...b, ...patch }))}
          />
        ) : null}

        <CanvasViewport
          doc={doc}
          activeTool={activeTool}
          brush={brush}
          shapeKind={shapeKind}
          wandTolerance={wandTolerance}
          editingMaskLayerId={editingMaskLayerId}
          zoom={zoom}
          pan={pan}
          selection={selection}
          cropRect={cropRect}
          onPanChange={setPan}
          onZoomChange={setZoom}
          onSelectLayer={(id) => replaceLive({ ...doc, activeLayerId: id, selectedLayerIds: [id] })}
          onTransformLayerLive={(id, patch) =>
            replaceLive(
              updateLayer(doc, id, (l) => ({
                ...l,
                transform: { ...l.transform, ...patch },
              })),
            )
          }
          onCommitDocument={commit}
          onCommitRasterData={(layerId, imageDataUrl, isMask) => {
            replaceLive(
              updateLayer(docRef.current, layerId, (l) =>
                isMask
                  ? {
                      ...l,
                      mask: {
                        enabled: true,
                        inverted: l.mask?.inverted ?? false,
                        linked: l.mask?.linked ?? true,
                        feather: l.mask?.feather ?? 0,
                        imageDataUrl,
                      },
                    }
                  : { ...l, imageDataUrl },
              ),
            );
          }}
          onEnsurePaintableLayer={ensurePaintableLayer}
          onCreateShapeAt={(rect) => {
            const layer = createShapeLayer(doc, shapeKind, { ...rect, fill: brush.color });
            commit(addLayer(doc, layer));
            setActiveTool("move");
          }}
          onCreateTextAt={(x, y) => {
            const layer = createTextLayer(doc, { x, y, color: brush.color });
            commit(addLayer(doc, layer));
            setActiveTool("move");
          }}
          onUpdateText={(layerId, text) =>
            replaceLive(
              updateLayer(doc, layerId, (l) => ({
                ...l,
                name: text.trim().slice(0, 24) || "Text Layer",
                text: l.text ? { ...l.text, text } : l.text,
              })),
            )
          }
          onPickColor={(hex) => setBrush((b) => ({ ...b, color: hex }))}
          onSelectionChange={setSelection}
          onCropRectChange={setCropRect}
          onDropFiles={(files) => void handleImportFiles(files)}
        />

        {!fullscreen ? (
          <RightInspector
            doc={doc}
            editingMaskLayerId={editingMaskLayerId}
            onSelectLayer={(id) => replaceLive({ ...doc, activeLayerId: id, selectedLayerIds: [id] })}
            onToggleVisible={(id) => commit(updateLayer(doc, id, (l) => ({ ...l, visible: !l.visible })))}
            onToggleLock={(id) => commit(updateLayer(doc, id, (l) => ({ ...l, locked: !l.locked })))}
            onRenameLayer={(id, name) => replaceLive(updateLayer(doc, id, (l) => ({ ...l, name })))}
            onChangeOpacity={(id, opacity) => replaceLive(updateLayer(doc, id, (l) => ({ ...l, opacity })))}
            onChangeBlendMode={(id, mode) => commit(setLayerBlendMode(doc, id, mode))}
            onToggleClippingMask={(id) =>
              commit(updateLayer(doc, id, (l) => ({ ...l, clippingMask: !l.clippingMask })))
            }
            onAddLayer={(kind) => {
              const layer =
                kind === "group"
                  ? createGroupLayer(doc)
                  : kind === "text"
                    ? createTextLayer(doc, { color: brush.color })
                    : kind === "shape"
                      ? createShapeLayer(doc, shapeKind, { fill: brush.color })
                      : createRasterLayer(doc, { name: "Pixel Layer" });
              commit(addLayer(doc, layer));
            }}
            onAddAdjustment={(kind) => commit(addLayer(doc, createAdjustmentLayer(doc, kind)))}
            onAddFilter={(kind) => commit(addLayer(doc, createFilterLayer(doc, kind)))}
            onAddOrToggleMask={(id) => {
              const target = doc.layers.find((l) => l.id === id);
              if (!target) return;
              if (!target.mask) {
                const maskUrl = createMaskDataUrl(doc.width, doc.height, true);
                commit(
                  updateLayer(doc, id, (l) => ({
                    ...l,
                    mask: { enabled: true, inverted: false, linked: true, feather: 0, imageDataUrl: maskUrl },
                  })),
                );
                setEditingMaskLayerId(id);
                setActiveTool("brush");
              } else {
                commit(
                  updateLayer(doc, id, (l) => ({
                    ...l,
                    mask: l.mask ? { ...l.mask, enabled: !l.mask.enabled } : l.mask,
                  })),
                );
              }
            }}
            onToggleEditMask={(id) => {
              setEditingMaskLayerId(id);
              if (id) setActiveTool("brush");
            }}
            onInvertMask={(id) =>
              commit(
                updateLayer(doc, id, (l) => ({
                  ...l,
                  mask: l.mask ? { ...l.mask, inverted: !l.mask.inverted } : l.mask,
                })),
              )
            }
            onDuplicateLayer={(id) => commit(duplicateLayer(doc, id))}
            onDeleteLayer={(id) => commit(deleteLayer(doc, id))}
            onReorderLayer={(src, dst, pos) => commit(reorderLayer(doc, src, dst, pos))}
            onUpdateLayer={(id, updater: (l: StudioLayer) => StudioLayer) =>
              replaceLive(updateLayer(doc, id, updater))
            }
          />
        ) : null}
      </div>

      <NewProjectDialog
        open={newDialogOpen}
        onClose={() => setNewDialogOpen(false)}
        onCreate={(input) => {
          const next = createBlankDocument(input);
          setHistory(createHistoryStack(next));
          setSelection(null);
          setCropRect(null);
          setPan({ x: 0, y: 0 });
          void persistDocument(next);
        }}
      />

      <ExportDialog open={exportDialogOpen} doc={doc} onClose={() => setExportDialogOpen(false)} />
    </div>
  );
}

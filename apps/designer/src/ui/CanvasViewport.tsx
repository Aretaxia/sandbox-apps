import { useEffect, useRef, useState, type DragEvent, type PointerEvent, type WheelEvent } from "react";
import { computeSnapPosition, getActiveLayer, type SnapGuide } from "../engine/documentStore";
import {
  applyLinearGradient,
  applySpotHeal,
  computeMagicWandSelection,
  loadSurfaceFromDataUrl,
  stampCloneDab,
  strokeBrushSegment,
  type PixelSurface,
} from "../engine/pixelOps";
import { WebGLStudioCompositor } from "../engine/webglCompositor";
import type {
  BrushSettings,
  SelectionState,
  ShapeKind,
  StudioDocument,
  StudioToolId,
} from "../types/document";

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "rot";

export interface CropRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export function CanvasViewport(props: {
  readonly doc: StudioDocument;
  readonly activeTool: StudioToolId;
  readonly brush: BrushSettings;
  readonly shapeKind: ShapeKind;
  readonly wandTolerance: number;
  readonly editingMaskLayerId: string | null;
  readonly zoom: number;
  readonly pan: { readonly x: number; readonly y: number };
  readonly selection: SelectionState | null;
  readonly cropRect: CropRect | null;
  readonly onPanChange: (pan: { readonly x: number; readonly y: number }) => void;
  readonly onZoomChange: (zoom: number) => void;
  readonly onSelectLayer: (layerId: string) => void;
  readonly onTransformLayerLive: (
    layerId: string,
    patch: { readonly x?: number; readonly y?: number; readonly width?: number; readonly height?: number; readonly rotation?: number },
  ) => void;
  readonly onCommitDocument: (next: StudioDocument) => void;
  readonly onCommitRasterData: (layerId: string, imageDataUrl: string, isMask: boolean) => void;
  readonly onEnsurePaintableLayer: () => { readonly layerId: string; readonly dataUrl?: string; readonly width: number; readonly height: number; readonly offsetX: number; readonly offsetY: number; readonly isMask: boolean };
  readonly onCreateShapeAt: (rect: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }) => void;
  readonly onCreateTextAt: (x: number, y: number) => void;
  readonly onUpdateText: (layerId: string, text: string) => void;
  readonly onPickColor: (hex: string) => void;
  readonly onSelectionChange: (selection: SelectionState | null) => void;
  readonly onCropRectChange: (rect: CropRect | null) => void;
  readonly onDropFiles: (files: FileList) => void;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const compositorRef = useRef<WebGLStudioCompositor | null>(null);
  const [renderTick, setRenderTick] = useState(0);
  const [backendLabel, setBackendLabel] = useState<"WebGL2" | "Canvas2D">("WebGL2");
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number } | null>(null);
  const [cursorClient, setCursorClient] = useState<{ x: number; y: number } | null>(null);
  const [snapGuides, setSnapGuides] = useState<ReadonlyArray<SnapGuide>>([]);
  const [editingTextLayerId, setEditingTextLayerId] = useState<string | null>(null);
  const [cloneSource, setCloneSource] = useState<{ x: number; y: number } | null>(null);
  const [spacePressed, setSpacePressed] = useState(false);

  // Active pointer gesture refs
  const dragRef = useRef<{
    kind:
      | "pan"
      | "move"
      | "resize"
      | "paint"
      | "marquee"
      | "lasso"
      | "shape"
      | "crop"
      | "gradient";
    startClientX: number;
    startClientY: number;
    startCanvasX: number;
    startCanvasY: number;
    startPanX: number;
    startPanY: number;
    layerId?: string;
    handle?: ResizeHandle;
    origTransform?: { x: number; y: number; width: number; height: number; rotation: number };
    surface?: PixelSurface;
    paintLayerId?: string;
    paintOffsetX?: number;
    paintOffsetY?: number;
    paintIsMask?: boolean;
    lastLocalX?: number;
    lastLocalY?: number;
    cloneOffsetX?: number;
    cloneOffsetY?: number;
    lassoPoints?: Array<readonly [number, number]>;
    draftRect?: { x: number; y: number; width: number; height: number };
    docBefore?: StudioDocument;
  } | null>(null);
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  // Spacebar temporary Hand tool
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        setSpacePressed(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePressed(false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Initialize WebGL2 compositor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const comp = new WebGLStudioCompositor(canvas, {
      onImageLoaded: () => setRenderTick((t) => t + 1),
    });
    compositorRef.current = comp;
    setBackendLabel(comp.backend === "webgl2" ? "WebGL2" : "Canvas2D");
    return () => {
      comp.dispose();
      compositorRef.current = null;
    };
  }, []);

  // Render on document changes
  useEffect(() => {
    const comp = compositorRef.current;
    if (!comp) return;
    const raf = requestAnimationFrame(() => {
      comp.render(props.doc, { showCheckerboard: true, maxDimension: 2048 });
    });
    return () => cancelAnimationFrame(raf);
  }, [props.doc, renderTick]);

  const screenToCanvas = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * props.doc.width;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * props.doc.height;
    return { x, y };
  };

  const hitTestLayer = (cx: number, cy: number): string | null => {
    for (let i = props.doc.layers.length - 1; i >= 0; i--) {
      const layer = props.doc.layers[i]!;
      if (!layer.visible || layer.locked) continue;
      if (layer.kind === "group" || layer.kind === "adjustment" || layer.kind === "filter") continue;
      const t = layer.transform;
      if (cx >= t.x && cx <= t.x + t.width && cy >= t.y && cy <= t.y + t.height) {
        return layer.id;
      }
    }
    return null;
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      props.onZoomChange(Math.max(0.1, Math.min(8, props.zoom * factor)));
    } else {
      props.onPanChange({ x: props.pan.x - e.deltaX, y: props.pan.y - e.deltaY });
    }
  };

  const handlePointerDown = async (e: PointerEvent<HTMLDivElement>) => {
    if (editingTextLayerId) return;
    if (e.button === 1 || props.activeTool === "hand" || spacePressed) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        kind: "pan",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: 0,
        startCanvasY: 0,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
      };
      return;
    }

    const pt = screenToCanvas(e.clientX, e.clientY);

    if (props.activeTool === "zoom") {
      props.onZoomChange(
        Math.max(0.1, Math.min(8, e.altKey ? props.zoom / 1.35 : props.zoom * 1.35)),
      );
      return;
    }

    if (props.activeTool === "eyedropper") {
      const sampled = compositorRef.current?.samplePixelHex(props.doc, pt.x, pt.y);
      if (sampled) props.onPickColor(sampled);
      return;
    }

    if (props.activeTool === "text") {
      props.onCreateTextAt(Math.round(pt.x), Math.round(pt.y));
      return;
    }

    if (props.activeTool === "magic-wand") {
      const target = props.onEnsurePaintableLayer();
      const surface = await loadSurfaceFromDataUrl(target.dataUrl, target.width, target.height);
      const sel = computeMagicWandSelection(
        surface,
        pt.x - target.offsetX,
        pt.y - target.offsetY,
        props.wandTolerance,
      );
      if (sel) {
        props.onSelectionChange({
          ...sel,
          bounds: {
            x: sel.bounds.x + target.offsetX,
            y: sel.bounds.y + target.offsetY,
            width: sel.bounds.width,
            height: sel.bounds.height,
          },
        });
      }
      return;
    }

    if (props.activeTool === "clone-stamp" && e.altKey) {
      setCloneSource({ x: pt.x, y: pt.y });
      return;
    }

    if (
      props.activeTool === "brush" ||
      props.activeTool === "eraser" ||
      props.activeTool === "blur" ||
      props.activeTool === "spot-heal" ||
      props.activeTool === "clone-stamp"
    ) {
      e.currentTarget.setPointerCapture(e.pointerId);
      const target = props.onEnsurePaintableLayer();
      const surface = await loadSurfaceFromDataUrl(target.dataUrl, target.width, target.height);
      const localX = pt.x - target.offsetX;
      const localY = pt.y - target.offsetY;
      const cloneOffsetX = cloneSource ? cloneSource.x - pt.x : -props.brush.size;
      const cloneOffsetY = cloneSource ? cloneSource.y - pt.y : 0;

      if (props.activeTool === "spot-heal") {
        applySpotHeal(surface, localX, localY, props.brush.size / 2);
      } else if (props.activeTool === "clone-stamp") {
        stampCloneDab(surface, localX, localY, cloneOffsetX, cloneOffsetY, props.brush);
      } else {
        const mode =
          props.activeTool === "eraser" ? "erase" : props.activeTool === "blur" ? "blur" : "paint";
        strokeBrushSegment(
          surface,
          localX,
          localY,
          localX,
          localY,
          props.brush,
          mode,
          e.pressure || 1,
          props.selection,
        );
      }
      props.onCommitRasterData(target.layerId, surface.canvas.toDataURL("image/png"), target.isMask);

      dragRef.current = {
        kind: "paint",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
        surface,
        paintLayerId: target.layerId,
        paintOffsetX: target.offsetX,
        paintOffsetY: target.offsetY,
        paintIsMask: target.isMask,
        lastLocalX: localX,
        lastLocalY: localY,
        cloneOffsetX,
        cloneOffsetY,
      };
      return;
    }

    if (props.activeTool === "gradient") {
      e.currentTarget.setPointerCapture(e.pointerId);
      const target = props.onEnsurePaintableLayer();
      const surface = await loadSurfaceFromDataUrl(target.dataUrl, target.width, target.height);
      dragRef.current = {
        kind: "gradient",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
        surface,
        paintLayerId: target.layerId,
        paintOffsetX: target.offsetX,
        paintOffsetY: target.offsetY,
        paintIsMask: target.isMask,
      };
      return;
    }

    if (props.activeTool === "marquee-rect" || props.activeTool === "marquee-ellipse") {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        kind: "marquee",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
      };
      return;
    }

    if (props.activeTool === "lasso") {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        kind: "lasso",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
        lassoPoints: [[pt.x, pt.y]],
      };
      return;
    }

    if (props.activeTool === "shape") {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        kind: "shape",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
      };
      return;
    }

    if (props.activeTool === "crop") {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        kind: "crop",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startCanvasX: pt.x,
        startCanvasY: pt.y,
        startPanX: props.pan.x,
        startPanY: props.pan.y,
      };
      return;
    }

    // Move tool
    const hitId = hitTestLayer(pt.x, pt.y);
    if (hitId) {
      props.onSelectLayer(hitId);
      const layer = props.doc.layers.find((l) => l.id === hitId);
      if (layer && !layer.locked) {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
          kind: "move",
          startClientX: e.clientX,
          startClientY: e.clientY,
          startCanvasX: pt.x,
          startCanvasY: pt.y,
          startPanX: props.pan.x,
          startPanY: props.pan.y,
          layerId: hitId,
          origTransform: { ...layer.transform },
          docBefore: props.doc,
        };
      }
    }
  };

  const startHandleDrag = (e: PointerEvent<HTMLButtonElement>, handle: ResizeHandle) => {
    e.stopPropagation();
    const active = getActiveLayer(props.doc);
    if (!active || active.locked) return;
    viewportRef.current?.setPointerCapture(e.pointerId);
    const pt = screenToCanvas(e.clientX, e.clientY);
    dragRef.current = {
      kind: "resize",
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCanvasX: pt.x,
      startCanvasY: pt.y,
      startPanX: props.pan.x,
      startPanY: props.pan.y,
      layerId: active.id,
      origTransform: { ...active.transform },
      docBefore: props.doc,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const pt = screenToCanvas(e.clientX, e.clientY);
    setCursorCoords({ x: Math.round(pt.x), y: Math.round(pt.y) });
    const vpRect = viewportRef.current?.getBoundingClientRect();
    if (vpRect) {
      setCursorClient({ x: e.clientX - vpRect.left, y: e.clientY - vpRect.top });
    }
    const drag = dragRef.current;
    if (!drag) return;

    if (drag.kind === "pan") {
      props.onPanChange({
        x: drag.startPanX + (e.clientX - drag.startClientX),
        y: drag.startPanY + (e.clientY - drag.startClientY),
      });
      return;
    }

    if (drag.kind === "move" && drag.layerId && drag.origTransform) {
      const dx = pt.x - drag.startCanvasX;
      const dy = pt.y - drag.startCanvasY;
      const snapped = computeSnapPosition(
        props.doc,
        drag.layerId,
        drag.origTransform.x + dx,
        drag.origTransform.y + dy,
        drag.origTransform.width,
        drag.origTransform.height,
        e.altKey ? 0 : 7,
      );
      setSnapGuides(snapped.guides);
      props.onTransformLayerLive(drag.layerId, { x: snapped.x, y: snapped.y });
      return;
    }

    if (drag.kind === "resize" && drag.layerId && drag.origTransform && drag.handle) {
      const orig = drag.origTransform;
      if (drag.handle === "rot") {
        const cx = orig.x + orig.width / 2;
        const cy = orig.y + orig.height / 2;
        const angle = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90;
        const snappedAngle = e.shiftKey ? Math.round(angle / 15) * 15 : Math.round(angle);
        props.onTransformLayerLive(drag.layerId, { rotation: snappedAngle });
        return;
      }
      const dx = pt.x - drag.startCanvasX;
      const dy = pt.y - drag.startCanvasY;
      let x = orig.x;
      let y = orig.y;
      let width = orig.width;
      let height = orig.height;
      if (drag.handle.includes("e")) width = Math.max(8, orig.width + dx);
      if (drag.handle.includes("s")) height = Math.max(8, orig.height + dy);
      if (drag.handle.includes("w")) {
        width = Math.max(8, orig.width - dx);
        x = orig.x + (orig.width - width);
      }
      if (drag.handle.includes("n")) {
        height = Math.max(8, orig.height - dy);
        y = orig.y + (orig.height - height);
      }
      if (e.shiftKey && drag.handle.length === 2) {
        const ratio = orig.width / Math.max(1, orig.height);
        height = Math.max(8, width / ratio);
      }
      props.onTransformLayerLive(drag.layerId, {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
      });
      return;
    }

    if (drag.kind === "paint" && drag.surface && drag.paintLayerId) {
      const localX = pt.x - (drag.paintOffsetX ?? 0);
      const localY = pt.y - (drag.paintOffsetY ?? 0);
      if (props.activeTool === "spot-heal") {
        applySpotHeal(drag.surface, localX, localY, props.brush.size / 2);
      } else if (props.activeTool === "clone-stamp") {
        stampCloneDab(
          drag.surface,
          localX,
          localY,
          drag.cloneOffsetX ?? -props.brush.size,
          drag.cloneOffsetY ?? 0,
          props.brush,
        );
      } else {
        const mode =
          props.activeTool === "eraser" ? "erase" : props.activeTool === "blur" ? "blur" : "paint";
        strokeBrushSegment(
          drag.surface,
          drag.lastLocalX ?? localX,
          drag.lastLocalY ?? localY,
          localX,
          localY,
          props.brush,
          mode,
          e.pressure || 1,
          props.selection,
        );
      }
      drag.lastLocalX = localX;
      drag.lastLocalY = localY;
      props.onCommitRasterData(
        drag.paintLayerId,
        drag.surface.canvas.toDataURL("image/png"),
        Boolean(drag.paintIsMask),
      );
      return;
    }

    if (drag.kind === "marquee" || drag.kind === "shape" || drag.kind === "crop") {
      const rect = {
        x: Math.min(drag.startCanvasX, pt.x),
        y: Math.min(drag.startCanvasY, pt.y),
        width: Math.abs(pt.x - drag.startCanvasX),
        height: Math.abs(pt.y - drag.startCanvasY),
      };
      drag.draftRect = rect;
      setDraftBox(rect);
      if (drag.kind === "crop") {
        props.onCropRectChange(rect);
      }
      return;
    }

    if (drag.kind === "lasso" && drag.lassoPoints) {
      drag.lassoPoints.push([pt.x, pt.y]);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [lx, ly] of drag.lassoPoints) {
        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
      }
      const rect = { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
      drag.draftRect = rect;
      setDraftBox(rect);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setSnapGuides([]);
    setDraftBox(null);

    if (drag.kind === "move" || drag.kind === "resize") {
      props.onCommitDocument(props.doc);
      return;
    }

    if (drag.kind === "gradient" && drag.surface && drag.paintLayerId) {
      const pt = screenToCanvas(e.clientX, e.clientY);
      applyLinearGradient(
        drag.surface,
        drag.startCanvasX - (drag.paintOffsetX ?? 0),
        drag.startCanvasY - (drag.paintOffsetY ?? 0),
        pt.x - (drag.paintOffsetX ?? 0),
        pt.y - (drag.paintOffsetY ?? 0),
        props.brush.color,
        props.brush.secondaryColor,
        props.brush.opacity,
      );
      props.onCommitRasterData(
        drag.paintLayerId,
        drag.surface.canvas.toDataURL("image/png"),
        Boolean(drag.paintIsMask),
      );
      return;
    }

    if (drag.kind === "marquee" && drag.draftRect && drag.draftRect.width > 2 && drag.draftRect.height > 2) {
      props.onSelectionChange({
        kind: props.activeTool === "marquee-ellipse" ? "ellipse" : "rect",
        bounds: drag.draftRect,
        feather: 0,
      });
      return;
    }

    if (drag.kind === "lasso" && drag.draftRect && drag.lassoPoints && drag.lassoPoints.length > 2) {
      props.onSelectionChange({
        kind: "lasso",
        bounds: drag.draftRect,
        points: drag.lassoPoints,
        feather: 0,
      });
      return;
    }

    if (drag.kind === "shape") {
      const rect = drag.draftRect && drag.draftRect.width > 8 && drag.draftRect.height > 8
        ? drag.draftRect
        : { x: drag.startCanvasX - 100, y: drag.startCanvasY - 100, width: 200, height: 200 };
      props.onCreateShapeAt({
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const pt = screenToCanvas(e.clientX, e.clientY);
    const hitId = hitTestLayer(pt.x, pt.y);
    if (!hitId) return;
    const layer = props.doc.layers.find((l) => l.id === hitId);
    if (layer?.kind === "text") {
      props.onSelectLayer(layer.id);
      setEditingTextLayerId(layer.id);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) {
      props.onDropFiles(e.dataTransfer.files);
    }
  };

  const activeLayer = getActiveLayer(props.doc);
  const showTransformBox =
    props.activeTool === "move" &&
    activeLayer &&
    activeLayer.visible &&
    (activeLayer.kind === "raster" || activeLayer.kind === "shape" || activeLayer.kind === "text");

  const stageW = props.doc.width * props.zoom;
  const stageH = props.doc.height * props.zoom;

  const cursorClass =
    spacePressed || props.activeTool === "hand"
      ? "cursor-grab"
      : props.activeTool === "zoom"
        ? "cursor-zoom-in"
        : props.activeTool === "move"
          ? "cursor-default"
          : "cursor-crosshair";

  return (
    <div
      ref={viewportRef}
      className={`sd-viewport ${cursorClass}`}
      onWheel={handleWheel}
      onPointerDown={(e) => void handlePointerDown(e)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setCursorClient(null)}
      onPointerUp={handlePointerUp}
      onDoubleClick={handleDoubleClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        className="sd-stage-wrap"
        style={{
          width: stageW,
          height: stageH,
          transform: `translate(${props.pan.x}px, ${props.pan.y}px)`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="sd-canvas"
          style={{ width: stageW, height: stageH }}
        />

        {/* Snap guides */}
        {snapGuides.map((g, i) =>
          g.axis === "x" ? (
            <div
              key={`gx-${i}`}
              className="sd-guide-v"
              style={{ left: g.position * props.zoom }}
            />
          ) : (
            <div
              key={`gy-${i}`}
              className="sd-guide-h"
              style={{ top: g.position * props.zoom }}
            />
          ),
        )}

        {/* Active selection marching ants */}
        {props.selection ? (
          <div
            className={`sd-selection-box ${props.selection.kind === "ellipse" ? "is-ellipse" : ""}`}
            style={{
              left: props.selection.bounds.x * props.zoom,
              top: props.selection.bounds.y * props.zoom,
              width: props.selection.bounds.width * props.zoom,
              height: props.selection.bounds.height * props.zoom,
            }}
          />
        ) : null}

        {/* Draft marquee / shape box */}
        {draftBox ? (
          <div
            className="sd-draft-box"
            style={{
              left: draftBox.x * props.zoom,
              top: draftBox.y * props.zoom,
              width: draftBox.width * props.zoom,
              height: draftBox.height * props.zoom,
            }}
          />
        ) : null}

        {/* Crop overlay */}
        {props.activeTool === "crop" && props.cropRect ? (
          <div
            className="sd-crop-box"
            style={{
              left: props.cropRect.x * props.zoom,
              top: props.cropRect.y * props.zoom,
              width: props.cropRect.width * props.zoom,
              height: props.cropRect.height * props.zoom,
            }}
          />
        ) : null}

        {/* Transform bounding box + 8 handles + rotate handle */}
        {showTransformBox ? (
          <div
            className="sd-transform-box"
            style={{
              left: activeLayer.transform.x * props.zoom,
              top: activeLayer.transform.y * props.zoom,
              width: activeLayer.transform.width * props.zoom,
              height: activeLayer.transform.height * props.zoom,
              transform: `rotate(${activeLayer.transform.rotation}deg)`,
            }}
          >
            {(["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const).map((handle) => (
              <button
                key={handle}
                type="button"
                aria-label={`Resize ${handle}`}
                className={`sd-handle sd-handle-${handle}`}
                onPointerDown={(e) => startHandleDrag(e, handle)}
              />
            ))}
            <button
              type="button"
              aria-label="Rotate layer"
              className="sd-handle-rot"
              onPointerDown={(e) => startHandleDrag(e, "rot")}
              title="Drag to rotate (Shift for 15° steps)"
            />
          </div>
        ) : null}

        {/* Clone Stamp source crosshair */}
        {props.activeTool === "clone-stamp" && cloneSource ? (
          <div
            className="sd-clone-crosshair"
            style={{
              left: cloneSource.x * props.zoom,
              top: cloneSource.y * props.zoom,
            }}
          />
        ) : null}

        {/* Inline text editor */}
        {editingTextLayerId && activeLayer?.id === editingTextLayerId && activeLayer.text ? (
          <textarea
            autoFocus
            className="sd-inline-text-editor"
            value={activeLayer.text.text}
            onChange={(e) => props.onUpdateText(activeLayer.id, e.target.value)}
            onBlur={() => setEditingTextLayerId(null)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setEditingTextLayerId(null);
            }}
            style={{
              left: activeLayer.transform.x * props.zoom,
              top: activeLayer.transform.y * props.zoom,
              width: activeLayer.transform.width * props.zoom,
              height: activeLayer.transform.height * props.zoom,
              fontFamily: activeLayer.text.fontFamily,
              fontSize: activeLayer.text.fontSize * props.zoom,
              fontWeight: activeLayer.text.fontWeight,
              color: activeLayer.text.color,
              textAlign: activeLayer.text.align,
            }}
          />
        ) : null}
      </div>

      {/* Live brush cursor ring */}
      {cursorClient &&
      (props.activeTool === "brush" ||
        props.activeTool === "eraser" ||
        props.activeTool === "spot-heal" ||
        props.activeTool === "clone-stamp" ||
        props.activeTool === "blur") ? (
        <div
          className="sd-brush-ring"
          style={{
            left: cursorClient.x,
            top: cursorClient.y,
            width: Math.max(6, props.brush.size * props.zoom),
            height: Math.max(6, props.brush.size * props.zoom),
          }}
        />
      ) : null}

      {/* Navigator minimap when zoomed in */}
      {props.zoom > 1.3 ? (
        <button
          type="button"
          className="sd-navigator"
          title="Click to recenter canvas"
          onClick={() => props.onPanChange({ x: 0, y: 0 })}
        >
          <span className="sd-navigator-label">Navigator · {Math.round(props.zoom * 100)}%</span>
          <div className="sd-navigator-frame">
            <div
              className="sd-navigator-view"
              style={{
                width: `${Math.min(100, Math.round(100 / props.zoom))}%`,
                height: `${Math.min(100, Math.round(100 / props.zoom))}%`,
              }}
            />
          </div>
        </button>
      ) : null}

      {/* Bottom status bar */}
      <div className="sd-statusbar">
        <span>
          {props.doc.width} × {props.doc.height} px · {props.doc.resolution} PPI
        </span>
        {props.editingMaskLayerId ? (
          <span className="sd-mask-badge">Editing Layer Mask (Paint White=Show / Black=Hide)</span>
        ) : null}
        {cursorCoords ? (
          <span>
            X {cursorCoords.x}, Y {cursorCoords.y}
          </span>
        ) : null}
        <span className="sd-gpu-badge">{backendLabel}</span>
      </div>
    </div>
  );
}

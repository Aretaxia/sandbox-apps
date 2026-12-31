import {
  AlignCenterHorizontalIcon,
  AlignCenterVerticalIcon,
  AlignEndHorizontalIcon,
  AlignEndVerticalIcon,
  AlignStartHorizontalIcon,
  AlignStartVerticalIcon,
  DownloadIcon,
  FilePlus2Icon,
  FlipHorizontal2Icon,
  FlipVertical2Icon,
  FolderOpenIcon,
  ImagePlusIcon,
  Maximize2Icon,
  Minimize2Icon,
  Redo2Icon,
  ScissorsIcon,
  Undo2Icon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";
import type {
  BrushPresetId,
  BrushSettings,
  ProjectSummary,
  ShapeKind,
  StudioDocument,
  StudioToolId,
} from "../types/document";

export function TopContextBar(props: {
  readonly doc: StudioDocument;
  readonly projects: ReadonlyArray<ProjectSummary>;
  readonly activeTool: StudioToolId;
  readonly brush: BrushSettings;
  readonly shapeKind: ShapeKind;
  readonly wandTolerance: number;
  readonly zoom: number;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly fullscreen: boolean;
  readonly saving: boolean;
  readonly hasCropRect: boolean;
  readonly hasSelection: boolean;
  readonly onSelectProject: (id: string) => void;
  readonly onRenameTitle: (title: string) => void;
  readonly onNewProject: () => void;
  readonly onImportFiles: () => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onChangeBrush: (patch: Partial<BrushSettings>) => void;
  readonly onChangeShapeKind: (kind: ShapeKind) => void;
  readonly onChangeWandTolerance: (tolerance: number) => void;
  readonly onAlign: (axis: "left" | "center-x" | "right" | "top" | "center-y" | "bottom") => void;
  readonly onFlip: (axis: "x" | "y") => void;
  readonly onApplyCrop: () => void;
  readonly onCancelCrop: () => void;
  readonly onClearSelection: () => void;
  readonly onInvertSelection: () => void;
  readonly onContentAwareFill: () => void;
  readonly onRemoveBackground: () => void;
  readonly removingBg: boolean;
  readonly onZoom: (next: number) => void;
  readonly onZoomFit: () => void;
  readonly onToggleFullscreen: () => void;
  readonly onOpenExport: () => void;
}) {
  const isPaintTool =
    props.activeTool === "brush" ||
    props.activeTool === "eraser" ||
    props.activeTool === "clone-stamp" ||
    props.activeTool === "spot-heal" ||
    props.activeTool === "blur";

  const isStandalone =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).has("standalone");

  return (
    <header className={`sd-topbar${isStandalone ? " is-standalone" : ""}`}>
      {/* Left: Project selector & file actions */}
      <div className="sd-topbar-group">
        <div className="sd-project-picker">
          <FolderOpenIcon className="sd-icon-xs sd-muted" />
          <select
            aria-label="Open project"
            value={props.doc.id}
            onChange={(e) => props.onSelectProject(e.target.value)}
            className="sd-select sd-select-project"
          >
            {props.projects.some((p) => p.id === props.doc.id) ? null : (
              <option value={props.doc.id}>{props.doc.title}</option>
            )}
            {props.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.width}×{p.height})
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          aria-label="Project title"
          value={props.doc.title}
          onChange={(e) => props.onRenameTitle(e.target.value)}
          className="sd-title-input"
          placeholder="Untitled Canvas"
        />

        <button type="button" className="sd-btn" onClick={props.onNewProject} title="New canvas (N)">
          <FilePlus2Icon className="sd-icon-xs" />
          <span>New</span>
        </button>

        <button
          type="button"
          className="sd-btn"
          onClick={props.onImportFiles}
          title="Import PNG, JPEG, WebP, SVG, or PSD"
        >
          <ImagePlusIcon className="sd-icon-xs" />
          <span>Import</span>
        </button>

        <div className="sd-vsep" />

        <button
          type="button"
          className="sd-icon-btn"
          disabled={!props.canUndo}
          onClick={props.onUndo}
          title="Undo (Ctrl/Cmd+Z)"
        >
          <Undo2Icon className="sd-icon-xs" />
        </button>
        <button
          type="button"
          className="sd-icon-btn"
          disabled={!props.canRedo}
          onClick={props.onRedo}
          title="Redo (Ctrl/Cmd+Shift+Z)"
        >
          <Redo2Icon className="sd-icon-xs" />
        </button>
      </div>

      {/* Center: Tool-specific contextual controls */}
      <div className="sd-topbar-context">
        {props.activeTool === "move" ? (
          <>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("left")} title="Align Left">
              <AlignStartVerticalIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("center-x")} title="Align Horizontal Center">
              <AlignCenterVerticalIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("right")} title="Align Right">
              <AlignEndVerticalIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("top")} title="Align Top">
              <AlignStartHorizontalIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("center-y")} title="Align Vertical Center">
              <AlignCenterHorizontalIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAlign("bottom")} title="Align Bottom">
              <AlignEndHorizontalIcon className="sd-icon-xs" />
            </button>
            <div className="sd-vsep" />
            <button type="button" className="sd-icon-btn" onClick={() => props.onFlip("x")} title="Flip Horizontal">
              <FlipHorizontal2Icon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onFlip("y")} title="Flip Vertical">
              <FlipVertical2Icon className="sd-icon-xs" />
            </button>
            <div className="sd-vsep" />
            <button
              type="button"
              className="sd-btn"
              disabled={props.removingBg}
              onClick={props.onRemoveBackground}
              title="Remove background from active raster layer"
            >
              <ScissorsIcon className="sd-icon-xs" />
              <span>{props.removingBg ? "Removing…" : "Remove BG"}</span>
            </button>
          </>
        ) : null}

        {isPaintTool ? (
          <>
            {props.activeTool === "brush" ? (
              <select
                aria-label="Brush preset"
                className="sd-select"
                value={props.brush.preset}
                onChange={(e) => props.onChangeBrush({ preset: e.target.value as BrushPresetId })}
              >
                <option value="airbrush">Airbrush</option>
                <option value="pen">Pen (Ink)</option>
                <option value="pencil">Pencil (Grain)</option>
                <option value="light">Light (Dodge/Burn)</option>
              </select>
            ) : null}
            <label className="sd-inline-field">
              <span>Size</span>
              <input
                type="range"
                min={2}
                max={240}
                value={props.brush.size}
                onChange={(e) => props.onChangeBrush({ size: Number(e.target.value) })}
              />
              <span className="sd-num">{props.brush.size}px</span>
            </label>
            <label className="sd-inline-field">
              <span>Hardness</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(props.brush.hardness * 100)}
                onChange={(e) => props.onChangeBrush({ hardness: Number(e.target.value) / 100 })}
              />
              <span className="sd-num">{Math.round(props.brush.hardness * 100)}%</span>
            </label>
            <label className="sd-inline-field">
              <span>Opacity</span>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(props.brush.opacity * 100)}
                onChange={(e) => props.onChangeBrush({ opacity: Number(e.target.value) / 100 })}
              />
              <span className="sd-num">{Math.round(props.brush.opacity * 100)}%</span>
            </label>
            {props.activeTool === "clone-stamp" ? (
              <span className="sd-hint">Alt+Click to set sample source</span>
            ) : null}
          </>
        ) : null}

        {props.activeTool === "shape" ? (
          <div className="sd-topbar-group">
            {(
              [
                ["rectangle", "Rect"],
                ["rounded-rect", "Rounded"],
                ["ellipse", "Ellipse"],
                ["polygon", "Polygon"],
                ["line", "Line"],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                className={`sd-btn ${props.shapeKind === kind ? "is-primary" : ""}`}
                onClick={() => props.onChangeShapeKind(kind)}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        {props.activeTool === "magic-wand" ? (
          <label className="sd-inline-field">
            <span>Tolerance</span>
            <input
              type="range"
              min={1}
              max={120}
              value={props.wandTolerance}
              onChange={(e) => props.onChangeWandTolerance(Number(e.target.value))}
            />
            <span className="sd-num">{props.wandTolerance}</span>
          </label>
        ) : null}

        {props.hasSelection ? (
          <>
            <div className="sd-vsep" />
            <button type="button" className="sd-btn" onClick={props.onContentAwareFill}>
              Content-Aware Fill
            </button>
            <button type="button" className="sd-btn" onClick={props.onInvertSelection}>
              Invert
            </button>
            <button type="button" className="sd-btn" onClick={props.onClearSelection}>
              Deselect
            </button>
          </>
        ) : null}

        {props.activeTool === "crop" && props.hasCropRect ? (
          <div className="sd-topbar-group">
            <button type="button" className="sd-btn is-primary" onClick={props.onApplyCrop}>
              Apply Crop
            </button>
            <button type="button" className="sd-btn" onClick={props.onCancelCrop}>
              Cancel
            </button>
          </div>
        ) : null}
      </div>

      {/* Right: Zoom, Fullscreen, Save indicator, Export */}
      <div className="sd-topbar-group">
        <span className="sd-save-pill">{props.saving ? "Saving…" : "Saved"}</span>
        <button
          type="button"
          className="sd-icon-btn"
          onClick={() => props.onZoom(Math.max(0.1, props.zoom / 1.25))}
          title="Zoom out"
        >
          <ZoomOutIcon className="sd-icon-xs" />
        </button>
        <button type="button" className="sd-zoom-btn" onClick={props.onZoomFit} title="Fit to view (Cmd/Ctrl+0)">
          {Math.round(props.zoom * 100)}%
        </button>
        <button
          type="button"
          className="sd-icon-btn"
          onClick={() => props.onZoom(Math.min(8, props.zoom * 1.25))}
          title="Zoom in"
        >
          <ZoomInIcon className="sd-icon-xs" />
        </button>
        <button
          type="button"
          className="sd-icon-btn"
          onClick={props.onToggleFullscreen}
          title="Toggle fullscreen canvas (F)"
        >
          {props.fullscreen ? <Minimize2Icon className="sd-icon-xs" /> : <Maximize2Icon className="sd-icon-xs" />}
        </button>
        <button type="button" className="sd-btn is-primary" onClick={props.onOpenExport}>
          <DownloadIcon className="sd-icon-xs" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}

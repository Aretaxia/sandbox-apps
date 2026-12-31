import { useState } from "react";
import {
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  FolderIcon,
  ImageIcon,
  LayersIcon,
  LockIcon,
  PlusIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  SquareIcon,
  Trash2Icon,
  TypeIcon,
  UnlockIcon,
  Wand2Icon,
} from "lucide-react";
import { getActiveLayer } from "../engine/documentStore";
import {
  BLEND_MODE_GROUPS,
  type AdjustmentKind,
  type BlendMode,
  type FilterKind,
  type LayerEffectsData,
  type StudioDocument,
  type StudioLayer,
} from "../types/document";

export function RightInspector(props: {
  readonly doc: StudioDocument;
  readonly editingMaskLayerId: string | null;
  readonly onSelectLayer: (id: string) => void;
  readonly onToggleVisible: (id: string) => void;
  readonly onToggleLock: (id: string) => void;
  readonly onRenameLayer: (id: string, name: string) => void;
  readonly onChangeOpacity: (id: string, opacity: number) => void;
  readonly onChangeBlendMode: (id: string, mode: BlendMode) => void;
  readonly onToggleClippingMask: (id: string) => void;
  readonly onAddLayer: (kind: "raster" | "group" | "text" | "shape") => void;
  readonly onAddAdjustment: (kind: AdjustmentKind) => void;
  readonly onAddFilter: (kind: FilterKind) => void;
  readonly onAddOrToggleMask: (id: string) => void;
  readonly onToggleEditMask: (id: string | null) => void;
  readonly onInvertMask: (id: string) => void;
  readonly onDuplicateLayer: (id: string) => void;
  readonly onDeleteLayer: (id: string) => void;
  readonly onReorderLayer: (sourceId: string, targetId: string, pos: "above" | "below") => void;
  readonly onUpdateLayer: (id: string, updater: (layer: StudioLayer) => StudioLayer) => void;
}) {
  const [tab, setTab] = useState<"layers" | "properties" | "effects">("layers");
  const [addMenu, setAddMenu] = useState<"none" | "adjustment" | "filter">("none");
  const [dragLayerId, setDragLayerId] = useState<string | null>(null);

  const active = getActiveLayer(props.doc);
  const displayLayers = [...props.doc.layers].reverse(); // Top-most layer first (Photoshop order)

  const layerIcon = (kind: StudioLayer["kind"]) => {
    switch (kind) {
      case "group":
        return <FolderIcon className="sd-icon-xs" />;
      case "text":
        return <TypeIcon className="sd-icon-xs" />;
      case "shape":
        return <SquareIcon className="sd-icon-xs" />;
      case "adjustment":
        return <SlidersHorizontalIcon className="sd-icon-xs" />;
      case "filter":
        return <Wand2Icon className="sd-icon-xs" />;
      default:
        return <ImageIcon className="sd-icon-xs" />;
    }
  };

  const patchEffects = (patch: Partial<LayerEffectsData>) => {
    if (!active) return;
    props.onUpdateLayer(active.id, (layer) => ({
      ...layer,
      effects: { ...(layer.effects ?? {}), ...patch },
    }));
  };

  return (
    <aside className="sd-inspector" aria-label="Studio inspector">
      {/* Tabs */}
      <div className="sd-inspector-tabs">
        <button
          type="button"
          className={`sd-tab-btn ${tab === "layers" ? "is-active" : ""}`}
          onClick={() => setTab("layers")}
        >
          <LayersIcon className="sd-icon-xs" />
          <span>Layers</span>
        </button>
        <button
          type="button"
          className={`sd-tab-btn ${tab === "properties" ? "is-active" : ""}`}
          onClick={() => setTab("properties")}
        >
          <SlidersHorizontalIcon className="sd-icon-xs" />
          <span>Inspect</span>
        </button>
        <button
          type="button"
          className={`sd-tab-btn ${tab === "effects" ? "is-active" : ""}`}
          onClick={() => setTab("effects")}
        >
          <SparklesIcon className="sd-icon-xs" />
          <span>FX</span>
        </button>
      </div>

      {/* LAYERS TAB */}
      {tab === "layers" ? (
        <div className="sd-inspector-body">
          {/* Active layer Blend Mode + Opacity */}
          {active ? (
            <div className="sd-layer-controls">
              <div className="sd-row-gap">
                <select
                  aria-label="Blend mode"
                  className="sd-select sd-flex-1"
                  value={active.blendMode}
                  onChange={(e) => props.onChangeBlendMode(active.id, e.target.value as BlendMode)}
                >
                  {BLEND_MODE_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.modes.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="sd-num">{Math.round(active.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                aria-label="Layer opacity"
                min={0}
                max={100}
                value={Math.round(active.opacity * 100)}
                onChange={(e) => props.onChangeOpacity(active.id, Number(e.target.value) / 100)}
                className="sd-range-full"
              />
              <div className="sd-row-gap sd-row-wrap">
                <button
                  type="button"
                  className={`sd-chip-btn ${active.mask?.enabled ? "is-active" : ""}`}
                  onClick={() => props.onAddOrToggleMask(active.id)}
                >
                  {active.mask ? (active.mask.enabled ? "Mask On" : "Mask Off") : "+ Mask"}
                </button>
                {active.mask ? (
                  <>
                    <button
                      type="button"
                      className={`sd-chip-btn ${props.editingMaskLayerId === active.id ? "is-primary" : ""}`}
                      onClick={() =>
                        props.onToggleEditMask(props.editingMaskLayerId === active.id ? null : active.id)
                      }
                    >
                      {props.editingMaskLayerId === active.id ? "Done Mask" : "Paint Mask"}
                    </button>
                    <button
                      type="button"
                      className="sd-chip-btn"
                      onClick={() => props.onInvertMask(active.id)}
                    >
                      Invert
                    </button>
                  </>
                ) : null}
                <button
                  type="button"
                  className={`sd-chip-btn ${active.clippingMask ? "is-active" : ""}`}
                  onClick={() => props.onToggleClippingMask(active.id)}
                  title="Clip to layer below"
                >
                  Clip
                </button>
              </div>
            </div>
          ) : null}

          {/* Quick Add Bar */}
          <div className="sd-layer-toolbar">
            <button type="button" className="sd-icon-btn" onClick={() => props.onAddLayer("raster")} title="New Pixel Layer">
              <PlusIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAddLayer("group")} title="New Folder">
              <FolderIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAddLayer("text")} title="New Text Layer">
              <TypeIcon className="sd-icon-xs" />
            </button>
            <button type="button" className="sd-icon-btn" onClick={() => props.onAddLayer("shape")} title="New Shape Layer">
              <SquareIcon className="sd-icon-xs" />
            </button>
            <button
              type="button"
              className={`sd-chip-btn ${addMenu === "adjustment" ? "is-primary" : ""}`}
              onClick={() => setAddMenu(addMenu === "adjustment" ? "none" : "adjustment")}
            >
              + Adj
            </button>
            <button
              type="button"
              className={`sd-chip-btn ${addMenu === "filter" ? "is-primary" : ""}`}
              onClick={() => setAddMenu(addMenu === "filter" ? "none" : "filter")}
            >
              + Filter
            </button>
          </div>

          {addMenu === "adjustment" ? (
            <div className="sd-add-popover">
              {(
                [
                  ["exposure", "Exposure / Contrast"],
                  ["hue-saturation", "Hue / Saturation"],
                  ["levels", "Levels"],
                  ["curves", "Curves"],
                  ["color-balance", "Color Balance"],
                  ["black-white", "Black & White"],
                  ["gradient-map", "Gradient Map"],
                  ["invert", "Invert"],
                ] as const
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  className="sd-menu-row"
                  onClick={() => {
                    props.onAddAdjustment(kind);
                    setAddMenu("none");
                    setTab("properties");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}

          {addMenu === "filter" ? (
            <div className="sd-add-popover">
              {(
                [
                  ["gaussian-blur", "Gaussian Blur"],
                  ["motion-blur", "Motion Blur"],
                  ["sharpen", "Sharpen"],
                  ["grain", "Film Grain"],
                  ["vignette", "Vignette"],
                  ["bloom", "Bloom / Glow"],
                  ["rgb-split", "RGB Split"],
                ] as const
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  className="sd-menu-row"
                  onClick={() => {
                    props.onAddFilter(kind);
                    setAddMenu("none");
                    setTab("properties");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}

          {/* Layer stack list */}
          <div className="sd-layer-list">
            {displayLayers.map((layer) => {
              const isActive = layer.id === props.doc.activeLayerId;
              return (
                <div
                  key={layer.id}
                  draggable
                  onDragStart={() => setDragLayerId(layer.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragLayerId && dragLayerId !== layer.id) {
                      props.onReorderLayer(dragLayerId, layer.id, "above");
                    }
                    setDragLayerId(null);
                  }}
                  onClick={() => props.onSelectLayer(layer.id)}
                  className={`sd-layer-row ${isActive ? "is-active" : ""} ${
                    layer.clippingMask ? "is-clipped" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="sd-row-eye"
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onToggleVisible(layer.id);
                    }}
                    title={layer.visible ? "Hide layer" : "Show layer"}
                  >
                    {layer.visible ? <EyeIcon className="sd-icon-xs" /> : <EyeOffIcon className="sd-icon-xs sd-muted" />}
                  </button>
                  <span className="sd-layer-thumb">{layerIcon(layer.kind)}</span>
                  <div className="sd-layer-meta">
                    <span className="sd-layer-name">{layer.name}</span>
                    <span className="sd-layer-sub">
                      {layer.blendMode !== "normal" ? `${layer.blendMode} · ` : ""}
                      {Math.round(layer.opacity * 100)}%
                      {layer.mask?.enabled ? " · Mask" : ""}
                    </span>
                  </div>
                  <div className="sd-layer-actions">
                    <button
                      type="button"
                      className="sd-row-eye"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onToggleLock(layer.id);
                      }}
                      title={layer.locked ? "Unlock" : "Lock"}
                    >
                      {layer.locked ? <LockIcon className="sd-icon-xs" /> : <UnlockIcon className="sd-icon-xs sd-muted" />}
                    </button>
                    <button
                      type="button"
                      className="sd-row-eye"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onDuplicateLayer(layer.id);
                      }}
                      title="Duplicate layer"
                    >
                      <CopyIcon className="sd-icon-xs" />
                    </button>
                    <button
                      type="button"
                      className="sd-row-eye sd-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onDeleteLayer(layer.id);
                      }}
                      title="Delete layer"
                    >
                      <Trash2Icon className="sd-icon-xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* PROPERTIES TAB */}
      {tab === "properties" && active ? (
        <div className="sd-inspector-body sd-inspector-scroll">
          <div className="sd-section">
            <label className="sd-field">
              <span>Layer Name</span>
              <input
                type="text"
                className="sd-input"
                value={active.name}
                onChange={(e) => props.onRenameLayer(active.id, e.target.value)}
              />
            </label>
          </div>

          {active.kind === "raster" || active.kind === "shape" || active.kind === "text" ? (
            <div className="sd-section">
              <div className="sd-section-title">Transform</div>
              <div className="sd-form-grid">
                {(
                  [
                    ["X", "x"],
                    ["Y", "y"],
                    ["W", "width"],
                    ["H", "height"],
                    ["Rot°", "rotation"],
                  ] as const
                ).map(([label, key]) => (
                  <label key={key} className="sd-field">
                    <span>{label}</span>
                    <input
                      type="number"
                      className="sd-input"
                      value={Math.round(active.transform[key])}
                      onChange={(e) =>
                        props.onUpdateLayer(active.id, (layer) => ({
                          ...layer,
                          transform: { ...layer.transform, [key]: Number(e.target.value) },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          {active.kind === "text" && active.text ? (
            <div className="sd-section">
              <div className="sd-section-title">Typography</div>
              <label className="sd-field">
                <span>Text</span>
                <textarea
                  rows={3}
                  className="sd-input"
                  value={active.text.text}
                  onChange={(e) =>
                    props.onUpdateLayer(active.id, (layer) => ({
                      ...layer,
                      text: layer.text ? { ...layer.text, text: e.target.value } : layer.text,
                    }))
                  }
                />
              </label>
              <div className="sd-form-grid">
                <label className="sd-field">
                  <span>Size</span>
                  <input
                    type="number"
                    min={8}
                    max={400}
                    className="sd-input"
                    value={active.text.fontSize}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        text: layer.text ? { ...layer.text, fontSize: Number(e.target.value) } : layer.text,
                      }))
                    }
                  />
                </label>
                <label className="sd-field">
                  <span>Color</span>
                  <input
                    type="color"
                    value={active.text.color}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        text: layer.text ? { ...layer.text, color: e.target.value } : layer.text,
                      }))
                    }
                  />
                </label>
                <label className="sd-field sd-col-span-2">
                  <span>Font</span>
                  <select
                    className="sd-select"
                    value={active.text.fontFamily}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        text: layer.text ? { ...layer.text, fontFamily: e.target.value } : layer.text,
                      }))
                    }
                  >
                    <option value="Inter, system-ui, sans-serif">Inter / Sans</option>
                    <option value="Georgia, 'Times New Roman', serif">Georgia / Serif</option>
                    <option value="'JetBrains Mono', ui-monospace, monospace">Mono</option>
                    <option value="Impact, Haettenschweiler, sans-serif">Impact / Display</option>
                  </select>
                </label>
              </div>
            </div>
          ) : null}

          {active.kind === "shape" && active.shape ? (
            <div className="sd-section">
              <div className="sd-section-title">Shape Style</div>
              <div className="sd-form-grid">
                <label className="sd-field">
                  <span>Fill</span>
                  <input
                    type="color"
                    value={active.shape.fill === "transparent" ? "#6366f1" : active.shape.fill}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        shape: layer.shape ? { ...layer.shape, fill: e.target.value, fillOpacity: 1 } : layer.shape,
                      }))
                    }
                  />
                </label>
                <label className="sd-field">
                  <span>Stroke</span>
                  <input
                    type="color"
                    value={active.shape.stroke === "transparent" ? "#ffffff" : active.shape.stroke}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        shape: layer.shape
                          ? { ...layer.shape, stroke: e.target.value, strokeWidth: Math.max(2, layer.shape.strokeWidth) }
                          : layer.shape,
                      }))
                    }
                  />
                </label>
                <label className="sd-field">
                  <span>Stroke W</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    className="sd-input"
                    value={active.shape.strokeWidth}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        shape: layer.shape ? { ...layer.shape, strokeWidth: Number(e.target.value) } : layer.shape,
                      }))
                    }
                  />
                </label>
                <label className="sd-field">
                  <span>Radius</span>
                  <input
                    type="number"
                    min={0}
                    max={250}
                    className="sd-input"
                    value={active.shape.cornerRadius}
                    onChange={(e) =>
                      props.onUpdateLayer(active.id, (layer) => ({
                        ...layer,
                        shape: layer.shape ? { ...layer.shape, cornerRadius: Number(e.target.value) } : layer.shape,
                      }))
                    }
                  />
                </label>
              </div>
            </div>
          ) : null}

          {/* Adjustment Layer live GPU sliders */}
          {active.kind === "adjustment" && active.adjustment ? (
            <div className="sd-section">
              <div className="sd-section-title">Adjustment · {active.adjustment.kind}</div>
              {active.adjustment.kind === "exposure" ? (
                <>
                  <SliderField
                    label="Exposure"
                    min={-3}
                    max={3}
                    step={0.05}
                    value={active.adjustment.exposure ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, exposure: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Contrast"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={active.adjustment.contrast ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, contrast: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Gamma"
                    min={0.2}
                    max={3}
                    step={0.05}
                    value={active.adjustment.gamma ?? 1}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, gamma: v } : l.adjustment,
                      }))
                    }
                  />
                </>
              ) : null}
              {active.adjustment.kind === "hue-saturation" ? (
                <>
                  <SliderField
                    label="Hue"
                    min={-180}
                    max={180}
                    step={1}
                    value={active.adjustment.hue ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, hue: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Saturation"
                    min={-1}
                    max={1.5}
                    step={0.02}
                    value={active.adjustment.saturation ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, saturation: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Lightness"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={active.adjustment.lightness ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, lightness: v } : l.adjustment,
                      }))
                    }
                  />
                </>
              ) : null}
              {active.adjustment.kind === "levels" ? (
                <>
                  <SliderField
                    label="Black Point"
                    min={0}
                    max={0.95}
                    step={0.01}
                    value={active.adjustment.blackPoint ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, blackPoint: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Midtones"
                    min={0.2}
                    max={3}
                    step={0.05}
                    value={active.adjustment.midtone ?? 1}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, midtone: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="White Point"
                    min={0.05}
                    max={1}
                    step={0.01}
                    value={active.adjustment.whitePoint ?? 1}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, whitePoint: v } : l.adjustment,
                      }))
                    }
                  />
                </>
              ) : null}
              {active.adjustment.kind === "color-balance" ? (
                <>
                  <SliderField
                    label="Cyan ↔ Red"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={active.adjustment.cyanRed ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, cyanRed: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Magenta ↔ Green"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={active.adjustment.magentaGreen ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, magentaGreen: v } : l.adjustment,
                      }))
                    }
                  />
                  <SliderField
                    label="Yellow ↔ Blue"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={active.adjustment.yellowBlue ?? 0}
                    onChange={(v) =>
                      props.onUpdateLayer(active.id, (l) => ({
                        ...l,
                        adjustment: l.adjustment ? { ...l.adjustment, yellowBlue: v } : l.adjustment,
                      }))
                    }
                  />
                </>
              ) : null}
              {active.adjustment.kind === "gradient-map" ? (
                <div className="sd-form-grid">
                  <label className="sd-field">
                    <span>Shadows</span>
                    <input
                      type="color"
                      value={active.adjustment.shadowColor ?? "#1b1464"}
                      onChange={(e) =>
                        props.onUpdateLayer(active.id, (l) => ({
                          ...l,
                          adjustment: l.adjustment ? { ...l.adjustment, shadowColor: e.target.value } : l.adjustment,
                        }))
                      }
                    />
                  </label>
                  <label className="sd-field">
                    <span>Highlights</span>
                    <input
                      type="color"
                      value={active.adjustment.highlightColor ?? "#ffd32a"}
                      onChange={(e) =>
                        props.onUpdateLayer(active.id, (l) => ({
                          ...l,
                          adjustment: l.adjustment ? { ...l.adjustment, highlightColor: e.target.value } : l.adjustment,
                        }))
                      }
                    />
                  </label>
                </div>
              ) : null}
              {active.adjustment.kind === "curves" ? (
                <div className="sd-curves-sliders">
                  {(["Blacks", "Shadows", "Midtones", "Highlights", "Whites"] as const).map((lbl, idx) => {
                    const pts = active.adjustment?.curvePoints ?? [
                      [0, 0],
                      [0.25, 0.25],
                      [0.5, 0.5],
                      [0.75, 0.75],
                      [1, 1],
                    ];
                    return (
                      <SliderField
                        key={lbl}
                        label={lbl}
                        min={0}
                        max={1}
                        step={0.01}
                        value={pts[idx]?.[1] ?? idx * 0.25}
                        onChange={(v) =>
                          props.onUpdateLayer(active.id, (l) => {
                            const nextPts = pts.map((p, pi) => (pi === idx ? ([p[0], v] as const) : p));
                            return {
                              ...l,
                              adjustment: l.adjustment ? { ...l.adjustment, curvePoints: nextPts } : l.adjustment,
                            };
                          })
                        }
                      />
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Filter Layer live GPU sliders */}
          {active.kind === "filter" && active.filter ? (
            <div className="sd-section">
              <div className="sd-section-title">Filter · {active.filter.kind}</div>
              {active.filter.radius !== undefined ? (
                <SliderField
                  label="Radius"
                  min={0}
                  max={60}
                  step={0.5}
                  value={active.filter.radius}
                  onChange={(v) =>
                    props.onUpdateLayer(active.id, (l) => ({
                      ...l,
                      filter: l.filter ? { ...l.filter, radius: v } : l.filter,
                    }))
                  }
                />
              ) : null}
              {active.filter.angle !== undefined ? (
                <SliderField
                  label="Angle"
                  min={-180}
                  max={180}
                  step={1}
                  value={active.filter.angle}
                  onChange={(v) =>
                    props.onUpdateLayer(active.id, (l) => ({
                      ...l,
                      filter: l.filter ? { ...l.filter, angle: v } : l.filter,
                    }))
                  }
                />
              ) : null}
              {active.filter.amount !== undefined ? (
                <SliderField
                  label="Amount"
                  min={0}
                  max={2}
                  step={0.02}
                  value={active.filter.amount}
                  onChange={(v) =>
                    props.onUpdateLayer(active.id, (l) => ({
                      ...l,
                      filter: l.filter ? { ...l.filter, amount: v } : l.filter,
                    }))
                  }
                />
              ) : null}
              {active.filter.threshold !== undefined ? (
                <SliderField
                  label="Threshold"
                  min={0}
                  max={1}
                  step={0.02}
                  value={active.filter.threshold}
                  onChange={(v) =>
                    props.onUpdateLayer(active.id, (l) => ({
                      ...l,
                      filter: l.filter ? { ...l.filter, threshold: v } : l.filter,
                    }))
                  }
                />
              ) : null}
              {active.filter.softness !== undefined ? (
                <SliderField
                  label="Softness"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={active.filter.softness}
                  onChange={(v) =>
                    props.onUpdateLayer(active.id, (l) => ({
                      ...l,
                      filter: l.filter ? { ...l.filter, softness: v } : l.filter,
                    }))
                  }
                />
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* EFFECTS TAB */}
      {tab === "effects" && active ? (
        <div className="sd-inspector-body sd-inspector-scroll">
          <div className="sd-section">
            <SliderField
              label="Fill Opacity"
              min={0}
              max={1}
              step={0.01}
              value={active.effects?.fillOpacity ?? 1}
              onChange={(v) => patchEffects({ fillOpacity: v })}
            />
          </div>

          <div className="sd-section">
            <label className="sd-check-head">
              <input
                type="checkbox"
                checked={Boolean(active.effects?.dropShadow?.enabled)}
                onChange={(e) =>
                  patchEffects({
                    dropShadow: {
                      enabled: e.target.checked,
                      color: active.effects?.dropShadow?.color ?? "#000000",
                      opacity: active.effects?.dropShadow?.opacity ?? 0.55,
                      offsetX: active.effects?.dropShadow?.offsetX ?? 0,
                      offsetY: active.effects?.dropShadow?.offsetY ?? 12,
                      blur: active.effects?.dropShadow?.blur ?? 24,
                    },
                  })
                }
              />
              <span>Drop Shadow</span>
            </label>
            {active.effects?.dropShadow?.enabled ? (
              <>
                <SliderField
                  label="Blur"
                  min={0}
                  max={80}
                  step={1}
                  value={active.effects.dropShadow.blur}
                  onChange={(v) => patchEffects({ dropShadow: { ...active.effects!.dropShadow!, blur: v } })}
                />
                <SliderField
                  label="Offset Y"
                  min={-60}
                  max={60}
                  step={1}
                  value={active.effects.dropShadow.offsetY}
                  onChange={(v) => patchEffects({ dropShadow: { ...active.effects!.dropShadow!, offsetY: v } })}
                />
                <SliderField
                  label="Opacity"
                  min={0}
                  max={1}
                  step={0.02}
                  value={active.effects.dropShadow.opacity}
                  onChange={(v) => patchEffects({ dropShadow: { ...active.effects!.dropShadow!, opacity: v } })}
                />
              </>
            ) : null}
          </div>

          <div className="sd-section">
            <label className="sd-check-head">
              <input
                type="checkbox"
                checked={Boolean(active.effects?.outerGlow?.enabled)}
                onChange={(e) =>
                  patchEffects({
                    outerGlow: {
                      enabled: e.target.checked,
                      color: active.effects?.outerGlow?.color ?? "#6366f1",
                      opacity: active.effects?.outerGlow?.opacity ?? 0.75,
                      blur: active.effects?.outerGlow?.blur ?? 20,
                    },
                  })
                }
              />
              <span>Outer Glow</span>
            </label>
            {active.effects?.outerGlow?.enabled ? (
              <>
                <input
                  type="color"
                  value={active.effects.outerGlow.color}
                  onChange={(e) => patchEffects({ outerGlow: { ...active.effects!.outerGlow!, color: e.target.value } })}
                />
                <SliderField
                  label="Blur"
                  min={0}
                  max={80}
                  step={1}
                  value={active.effects.outerGlow.blur}
                  onChange={(v) => patchEffects({ outerGlow: { ...active.effects!.outerGlow!, blur: v } })}
                />
              </>
            ) : null}
          </div>

          <div className="sd-section">
            <label className="sd-check-head">
              <input
                type="checkbox"
                checked={Boolean(active.effects?.stroke?.enabled)}
                onChange={(e) =>
                  patchEffects({
                    stroke: {
                      enabled: e.target.checked,
                      color: active.effects?.stroke?.color ?? "#ffffff",
                      width: active.effects?.stroke?.width ?? 4,
                      opacity: active.effects?.stroke?.opacity ?? 1,
                      position: "outside",
                    },
                  })
                }
              />
              <span>Stroke</span>
            </label>
            {active.effects?.stroke?.enabled ? (
              <>
                <input
                  type="color"
                  value={active.effects.stroke.color}
                  onChange={(e) => patchEffects({ stroke: { ...active.effects!.stroke!, color: e.target.value } })}
                />
                <SliderField
                  label="Width"
                  min={1}
                  max={40}
                  step={1}
                  value={active.effects.stroke.width}
                  onChange={(v) => patchEffects({ stroke: { ...active.effects!.stroke!, width: v } })}
                />
              </>
            ) : null}
          </div>

          <div className="sd-section">
            <label className="sd-check-head">
              <input
                type="checkbox"
                checked={Boolean(active.effects?.colorOverlay?.enabled)}
                onChange={(e) =>
                  patchEffects({
                    colorOverlay: {
                      enabled: e.target.checked,
                      color: active.effects?.colorOverlay?.color ?? "#ec4899",
                      opacity: active.effects?.colorOverlay?.opacity ?? 0.5,
                    },
                  })
                }
              />
              <span>Color Overlay</span>
            </label>
            {active.effects?.colorOverlay?.enabled ? (
              <>
                <input
                  type="color"
                  value={active.effects.colorOverlay.color}
                  onChange={(e) =>
                    patchEffects({ colorOverlay: { ...active.effects!.colorOverlay!, color: e.target.value } })
                  }
                />
                <SliderField
                  label="Opacity"
                  min={0}
                  max={1}
                  step={0.02}
                  value={active.effects.colorOverlay.opacity}
                  onChange={(v) =>
                    patchEffects({ colorOverlay: { ...active.effects!.colorOverlay!, opacity: v } })
                  }
                />
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </aside>
  );
}

function SliderField(props: {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly onChange: (val: number) => void;
}) {
  return (
    <label className="sd-slider-field">
      <div className="sd-slider-head">
        <span>{props.label}</span>
        <span className="sd-num">{Number(props.value.toFixed(2))}</span>
      </div>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  );
}

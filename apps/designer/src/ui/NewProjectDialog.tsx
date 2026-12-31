import { useState } from "react";
import { CANVAS_PRESETS } from "../types/document";

export function NewProjectDialog(props: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreate: (input: {
    readonly title: string;
    readonly width: number;
    readonly height: number;
    readonly backgroundColor: string;
  }) => void;
}) {
  const [title, setTitle] = useState("Untitled Canvas");
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [backgroundColor, setBackgroundColor] = useState("#14161b");

  if (!props.open) return null;

  return (
    <div className="sd-modal-backdrop" onClick={props.onClose}>
      <div className="sd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sd-modal-head">
          <h3>New Canvas</h3>
          <button type="button" className="sd-icon-btn" onClick={props.onClose}>
            ✕
          </button>
        </div>

        <div className="sd-modal-body">
          <div className="sd-preset-grid">
            {CANVAS_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`sd-preset-card ${
                  width === preset.width && height === preset.height ? "is-active" : ""
                }`}
                onClick={() => {
                  setTitle(preset.name);
                  setWidth(preset.width);
                  setHeight(preset.height);
                  setBackgroundColor(preset.background);
                }}
              >
                <span className="sd-preset-cat">{preset.category}</span>
                <span className="sd-preset-name">{preset.name}</span>
                <span className="sd-preset-dim">
                  {preset.width} × {preset.height}
                </span>
              </button>
            ))}
          </div>

          <div className="sd-form-grid">
            <label className="sd-field sd-col-span-2">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="sd-input"
              />
            </label>
            <label className="sd-field">
              <span>Width (px)</span>
              <input
                type="number"
                min={16}
                max={8192}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="sd-input"
              />
            </label>
            <label className="sd-field">
              <span>Height (px)</span>
              <input
                type="number"
                min={16}
                max={8192}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="sd-input"
              />
            </label>
            <label className="sd-field sd-col-span-2">
              <span>Background</span>
              <div className="sd-row-gap">
                <button
                  type="button"
                  className={`sd-btn ${backgroundColor === "transparent" ? "is-primary" : ""}`}
                  onClick={() => setBackgroundColor("transparent")}
                >
                  Transparent
                </button>
                <button
                  type="button"
                  className={`sd-btn ${backgroundColor === "#14161b" ? "is-primary" : ""}`}
                  onClick={() => setBackgroundColor("#14161b")}
                >
                  Dark
                </button>
                <button
                  type="button"
                  className={`sd-btn ${backgroundColor === "#ffffff" ? "is-primary" : ""}`}
                  onClick={() => setBackgroundColor("#ffffff")}
                >
                  White
                </button>
                <input
                  type="color"
                  value={backgroundColor === "transparent" ? "#14161b" : backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                />
              </div>
            </label>
          </div>
        </div>

        <div className="sd-modal-foot">
          <button type="button" className="sd-btn" onClick={props.onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="sd-btn is-primary"
            onClick={() => {
              props.onCreate({ title, width, height, backgroundColor });
              props.onClose();
            }}
          >
            Create Canvas
          </button>
        </div>
      </div>
    </div>
  );
}

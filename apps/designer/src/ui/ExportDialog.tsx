import { useEffect, useState } from "react";
import {
  copyMergedToClipboard,
  downloadBlob,
  renderExportBlob,
  type ExportFormat,
} from "../engine/exportEngine";
import { exportDocumentToPsdBlob } from "../engine/psdCodec";
import type { StudioDocument } from "../types/document";

export function ExportDialog(props: {
  readonly open: boolean;
  readonly doc: StudioDocument;
  readonly onClose: () => void;
}) {
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(0.92);
  const [scale, setScale] = useState(1);
  const [previewSizeKb, setPreviewSizeKb] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    if (!props.open || format === "psd") {
      setPreviewSizeKb(null);
      return;
    }
    let cancelled = false;
    void renderExportBlob(props.doc, { format, quality, scale })
      .then((res) => {
        if (!cancelled) setPreviewSizeKb(Math.max(1, Math.round(res.blob.size / 1024)));
      })
      .catch(() => {
        if (!cancelled) setPreviewSizeKb(null);
      });
    return () => {
      cancelled = true;
    };
  }, [props.open, props.doc, format, quality, scale]);

  if (!props.open) return null;

  const safeName = props.doc.title.trim().replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase() || "canvas";

  const handleExport = async () => {
    setBusy(true);
    try {
      if (format === "psd") {
        const blob = await exportDocumentToPsdBlob(props.doc);
        downloadBlob(blob, `${safeName}.psd`);
      } else {
        const { blob } = await renderExportBlob(props.doc, { format, quality, scale });
        const ext = format === "jpeg" ? "jpg" : format;
        downloadBlob(blob, `${safeName}${scale !== 1 ? `@${scale}x` : ""}.${ext}`);
      }
      props.onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      const ok = await copyMergedToClipboard(props.doc);
      if (ok) {
        setCopiedNotice(true);
        window.setTimeout(() => setCopiedNotice(false), 2000);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sd-modal-backdrop" onClick={props.onClose}>
      <div className="sd-modal sd-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="sd-modal-head">
          <h3>Export As</h3>
          <button type="button" className="sd-icon-btn" onClick={props.onClose}>
            ✕
          </button>
        </div>

        <div className="sd-modal-body">
          <div className="sd-form-grid">
            <label className="sd-field sd-col-span-2">
              <span>Format</span>
              <div className="sd-row-gap">
                {(["png", "jpeg", "webp", "psd"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`sd-btn ${format === fmt ? "is-primary" : ""}`}
                    onClick={() => setFormat(fmt)}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </label>

            {format !== "psd" ? (
              <>
                <label className="sd-field">
                  <span>Scale</span>
                  <select
                    className="sd-select"
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                  >
                    <option value={0.5}>0.5× ({Math.round(props.doc.width * 0.5)}×{Math.round(props.doc.height * 0.5)})</option>
                    <option value={1}>1× ({props.doc.width}×{props.doc.height})</option>
                    <option value={2}>2× ({props.doc.width * 2}×{props.doc.height * 2})</option>
                  </select>
                </label>

                {format !== "png" ? (
                  <label className="sd-field">
                    <span>Quality ({Math.round(quality * 100)}%)</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={Math.round(quality * 100)}
                      onChange={(e) => setQuality(Number(e.target.value) / 100)}
                    />
                  </label>
                ) : null}
              </>
            ) : (
              <p className="sd-hint sd-col-span-2">
                Exports an editable Photoshop (.PSD) file with all layers, folders, opacity, and blend modes preserved.
              </p>
            )}
          </div>

          <div className="sd-export-meta">
            <span>
              Output: {Math.round(props.doc.width * (format === "psd" ? 1 : scale))} ×{" "}
              {Math.round(props.doc.height * (format === "psd" ? 1 : scale))} px
            </span>
            {previewSizeKb !== null ? <span>~{previewSizeKb.toLocaleString()} KB</span> : null}
          </div>
        </div>

        <div className="sd-modal-foot">
          <button type="button" className="sd-btn" disabled={busy} onClick={() => void handleCopy()}>
            {copiedNotice ? "Copied!" : "Copy Merged"}
          </button>
          <button
            type="button"
            className="sd-btn is-primary"
            disabled={busy}
            onClick={() => void handleExport()}
          >
            {busy ? "Exporting…" : `Download ${format.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
}

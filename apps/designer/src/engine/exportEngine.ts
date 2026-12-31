import { renderDocumentToCanvas } from "./webglCompositor";
import type { StudioDocument } from "../types/document";

export type ExportFormat = "png" | "jpeg" | "webp" | "psd";

export interface ExportOptions {
  readonly format: ExportFormat;
  readonly quality: number; // 0.1..1
  readonly scale: number; // 0.5, 1, 2
}

export async function renderExportBlob(
  doc: StudioDocument,
  options: ExportOptions,
): Promise<{ readonly blob: Blob; readonly dataUrl: string; readonly width: number; readonly height: number }> {
  const canvas = await renderDocumentToCanvas(doc, {
    scale: options.scale,
    transparentBackground: options.format !== "jpeg",
  });
  const mime =
    options.format === "jpeg"
      ? "image/jpeg"
      : options.format === "webp"
        ? "image/webp"
        : "image/png";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas export returned empty blob"))),
      mime,
      options.format === "png" ? undefined : options.quality,
    );
  });
  const dataUrl = canvas.toDataURL(mime, options.format === "png" ? undefined : options.quality);
  return { blob, dataUrl, width: canvas.width, height: canvas.height };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyMergedToClipboard(doc: StudioDocument): Promise<boolean> {
  try {
    const { blob } = await renderExportBlob(doc, { format: "png", quality: 1, scale: 1 });
    if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

import { readPsd, writePsdBuffer } from "../vendor/ag-psd.mjs";
import type { BlendMode as PsdBlendMode, Layer as PsdLayer, Psd } from "ag-psd";
import { makeId } from "./documentStore.ts";
import { renderDocumentToCanvas } from "./webglCompositor.ts";
import type { BlendMode, StudioDocument, StudioLayer } from "../types/document.ts";

const PSD_TO_STUDIO_BLEND: Partial<Record<string, BlendMode>> = {
  normal: "normal",
  darken: "darken",
  multiply: "multiply",
  "color burn": "color-burn",
  "linear burn": "linear-burn",
  lighten: "lighten",
  screen: "screen",
  "color dodge": "color-dodge",
  "linear dodge": "linear-dodge",
  overlay: "overlay",
  "soft light": "soft-light",
  "hard light": "hard-light",
  "vivid light": "vivid-light",
  "linear light": "linear-light",
  "pin light": "pin-light",
  difference: "difference",
  exclusion: "exclusion",
  subtract: "subtract",
  divide: "divide",
  hue: "hue",
  saturation: "saturation",
  color: "color",
  luminosity: "luminosity",
};

const STUDIO_TO_PSD_BLEND: Record<BlendMode, PsdBlendMode> = {
  normal: "normal",
  darken: "darken",
  multiply: "multiply",
  "color-burn": "color burn",
  "linear-burn": "linear burn",
  lighten: "lighten",
  screen: "screen",
  "color-dodge": "color dodge",
  "linear-dodge": "linear dodge",
  overlay: "overlay",
  "soft-light": "soft light",
  "hard-light": "hard light",
  "vivid-light": "vivid light",
  "linear-light": "linear light",
  "pin-light": "pin light",
  difference: "difference",
  exclusion: "exclusion",
  subtract: "subtract",
  divide: "divide",
  hue: "hue",
  saturation: "saturation",
  color: "color",
  luminosity: "luminosity",
};

function flattenPsdLayers(
  psdLayers: ReadonlyArray<PsdLayer>,
  parentId: string | null,
  docWidth: number,
  docHeight: number,
  out: Array<StudioLayer>,
): void {
  for (const psdLayer of psdLayers) {
    const id = makeId("lyr");
    const blendMode = PSD_TO_STUDIO_BLEND[psdLayer.blendMode ?? "normal"] ?? "normal";
    const opacity = typeof psdLayer.opacity === "number" ? psdLayer.opacity : 1;
    const visible = !psdLayer.hidden;

    if (psdLayer.children && psdLayer.children.length > 0) {
      out.push({
        id,
        name: psdLayer.name || "Group",
        kind: "group",
        parentId,
        visible,
        locked: false,
        opacity,
        blendMode: "normal",
        clippingMask: Boolean(psdLayer.clipping),
        transform: { x: 0, y: 0, width: docWidth, height: docHeight, rotation: 0, flipX: false, flipY: false },
        collapsed: !psdLayer.opened,
      });
      flattenPsdLayers(psdLayer.children, id, docWidth, docHeight, out);
      continue;
    }

    const left = psdLayer.left ?? 0;
    const top = psdLayer.top ?? 0;
    const width = Math.max(1, (psdLayer.right ?? docWidth) - left);
    const height = Math.max(1, (psdLayer.bottom ?? docHeight) - top);

    if (psdLayer.text?.text) {
      out.push({
        id,
        name: psdLayer.name || psdLayer.text.text.slice(0, 24),
        kind: "text",
        parentId,
        visible,
        locked: false,
        opacity,
        blendMode,
        clippingMask: Boolean(psdLayer.clipping),
        transform: { x: left, y: top, width, height, rotation: 0, flipX: false, flipY: false },
        text: {
          text: psdLayer.text.text,
          fontFamily: psdLayer.text.style?.font?.name || "Inter, system-ui, sans-serif",
          fontSize: psdLayer.text.style?.fontSize ?? 36,
          fontWeight: 600,
          fontStyle: "normal",
          color: "#ffffff",
          align: "left",
          lineHeight: 1.2,
          letterSpacing: 0,
        },
      });
      continue;
    }

    const canvas = psdLayer.canvas;
    const imageDataUrl = canvas ? canvas.toDataURL("image/png") : undefined;
    const maskCanvas = psdLayer.mask?.canvas;
    const maskDataUrl = maskCanvas ? maskCanvas.toDataURL("image/png") : undefined;

    out.push({
      id,
      name: psdLayer.name || "Layer",
      kind: "raster",
      parentId,
      visible,
      locked: false,
      opacity,
      blendMode,
      clippingMask: Boolean(psdLayer.clipping),
      transform: { x: left, y: top, width, height, rotation: 0, flipX: false, flipY: false },
      ...(imageDataUrl ? { imageDataUrl } : {}),
      ...(maskDataUrl
        ? {
            mask: {
              enabled: !psdLayer.mask?.disabled,
              inverted: false,
              linked: true,
              feather: 0,
              imageDataUrl: maskDataUrl,
            },
          }
        : {}),
    });
  }
}

export function importPsdBuffer(buffer: ArrayBuffer, fileName: string): StudioDocument {
  const psd = readPsd(buffer);
  const width = Math.max(16, psd.width || 1200);
  const height = Math.max(16, psd.height || 800);
  const layers: Array<StudioLayer> = [];

  if (psd.children && psd.children.length > 0) {
    flattenPsdLayers(psd.children, null, width, height, layers);
  } else if (psd.canvas) {
    layers.push({
      id: makeId("lyr"),
      name: "Composite",
      kind: "raster",
      parentId: null,
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: "normal",
      clippingMask: false,
      transform: { x: 0, y: 0, width, height, rotation: 0, flipX: false, flipY: false },
      imageDataUrl: psd.canvas.toDataURL("image/png"),
    });
  }

  return {
    id: makeId("comp"),
    format: "com.compositor.project",
    formatVersion: 28,
    title: fileName.replace(/\.psd$/i, "") || "Imported PSD",
    width,
    height,
    resolution: 72,
    backgroundColor: "transparent",
    activeLayerId: layers[layers.length - 1]?.id ?? null,
    selectedLayerIds: layers.length > 0 ? [layers[layers.length - 1]!.id] : [],
    layers,
    updatedAt: new Date().toISOString(),
  };
}

export async function exportDocumentToPsdBlob(doc: StudioDocument): Promise<Blob> {
  const compositeCanvas = await renderDocumentToCanvas(doc, { scale: 1 });
  const psdChildren: Array<PsdLayer> = [];

  for (const layer of doc.layers) {
    if (layer.kind === "group" || layer.kind === "adjustment" || layer.kind === "filter") continue;
    // Render each individual layer onto a canvas for clean PSD interoperability
    const singleDoc: StudioDocument = {
      ...doc,
      backgroundColor: "transparent",
      layers: [{ ...layer, visible: true, opacity: 1, blendMode: "normal" }],
    };
    const layerCanvas = await renderDocumentToCanvas(singleDoc, { scale: 1 });
    psdChildren.push({
      name: layer.name,
      hidden: !layer.visible,
      opacity: layer.opacity,
      blendMode: STUDIO_TO_PSD_BLEND[layer.blendMode] ?? "normal",
      clipping: layer.clippingMask,
      left: 0,
      top: 0,
      right: doc.width,
      bottom: doc.height,
      canvas: layerCanvas,
    });
  }

  const psd: Psd = {
    width: doc.width,
    height: doc.height,
    canvas: compositeCanvas,
    children: psdChildren,
  };
  const buffer = writePsdBuffer(psd);
  return new Blob([new Uint8Array(buffer)], { type: "image/vnd.adobe.photoshop" });
}

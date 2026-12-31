export type BlendMode =
  | "normal"
  | "darken"
  | "multiply"
  | "color-burn"
  | "linear-burn"
  | "lighten"
  | "screen"
  | "color-dodge"
  | "linear-dodge"
  | "overlay"
  | "soft-light"
  | "hard-light"
  | "vivid-light"
  | "linear-light"
  | "pin-light"
  | "difference"
  | "exclusion"
  | "subtract"
  | "divide"
  | "hue"
  | "saturation"
  | "color"
  | "luminosity";

export const BLEND_MODE_GROUPS: ReadonlyArray<{
  readonly label: string;
  readonly modes: ReadonlyArray<{ readonly id: BlendMode; readonly label: string }>;
}> = [
  {
    label: "Normal",
    modes: [{ id: "normal", label: "Normal" }],
  },
  {
    label: "Darken",
    modes: [
      { id: "darken", label: "Darken" },
      { id: "multiply", label: "Multiply" },
      { id: "color-burn", label: "Color Burn" },
      { id: "linear-burn", label: "Linear Burn" },
    ],
  },
  {
    label: "Lighten",
    modes: [
      { id: "lighten", label: "Lighten" },
      { id: "screen", label: "Screen" },
      { id: "color-dodge", label: "Color Dodge" },
      { id: "linear-dodge", label: "Linear Dodge (Add)" },
    ],
  },
  {
    label: "Contrast",
    modes: [
      { id: "overlay", label: "Overlay" },
      { id: "soft-light", label: "Soft Light" },
      { id: "hard-light", label: "Hard Light" },
      { id: "vivid-light", label: "Vivid Light" },
      { id: "linear-light", label: "Linear Light" },
      { id: "pin-light", label: "Pin Light" },
    ],
  },
  {
    label: "Inversion",
    modes: [
      { id: "difference", label: "Difference" },
      { id: "exclusion", label: "Exclusion" },
      { id: "subtract", label: "Subtract" },
      { id: "divide", label: "Divide" },
    ],
  },
  {
    label: "Component",
    modes: [
      { id: "hue", label: "Hue" },
      { id: "saturation", label: "Saturation" },
      { id: "color", label: "Color" },
      { id: "luminosity", label: "Luminosity" },
    ],
  },
];

export type LayerKind = "raster" | "group" | "text" | "shape" | "adjustment" | "filter";

export type ShapeKind = "rectangle" | "rounded-rect" | "ellipse" | "line" | "polygon";

export type AdjustmentKind =
  | "exposure"
  | "hue-saturation"
  | "levels"
  | "curves"
  | "color-balance"
  | "black-white"
  | "gradient-map"
  | "invert";

export type FilterKind =
  | "gaussian-blur"
  | "motion-blur"
  | "sharpen"
  | "grain"
  | "vignette"
  | "bloom"
  | "rgb-split";

export interface LayerTransform {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rotation: number; // degrees clockwise
  readonly flipX: boolean;
  readonly flipY: boolean;
}

export interface TextLayerData {
  readonly text: string;
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly fontWeight: number;
  readonly fontStyle: "normal" | "italic";
  readonly color: string;
  readonly align: "left" | "center" | "right";
  readonly lineHeight: number;
  readonly letterSpacing: number;
}

export interface ShapeLayerData {
  readonly shape: ShapeKind;
  readonly fill: string;
  readonly fillOpacity: number;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly cornerRadius: number;
  readonly sides?: number;
}

export interface AdjustmentLayerData {
  readonly kind: AdjustmentKind;
  // Exposure
  readonly exposure?: number; // -4..4
  readonly contrast?: number; // -1..1
  readonly gamma?: number; // 0.2..3
  // Hue / Saturation
  readonly hue?: number; // -180..180
  readonly saturation?: number; // -1..1
  readonly lightness?: number; // -1..1
  // Levels
  readonly blackPoint?: number; // 0..1
  readonly midtone?: number; // 0.1..5
  readonly whitePoint?: number; // 0..1
  readonly outBlack?: number; // 0..1
  readonly outWhite?: number; // 0..1
  // Curves (5 control points y-values at x = 0, 0.25, 0.5, 0.75, 1)
  readonly curvePoints?: ReadonlyArray<readonly [number, number]>;
  // Color balance (-1..1)
  readonly cyanRed?: number;
  readonly magentaGreen?: number;
  readonly yellowBlue?: number;
  // Gradient map
  readonly shadowColor?: string;
  readonly highlightColor?: string;
}

export interface FilterLayerData {
  readonly kind: FilterKind;
  readonly radius?: number; // px for blur / bloom / sharpen
  readonly angle?: number; // degrees for motion blur / rgb split
  readonly amount?: number; // 0..2 intensity
  readonly threshold?: number; // 0..1 for bloom
  readonly softness?: number; // 0..1 for vignette
}

export interface LayerMaskData {
  readonly enabled: boolean;
  readonly inverted: boolean;
  readonly linked: boolean;
  readonly feather: number;
  readonly imageDataUrl?: string; // grayscale mask PNG data URL
  readonly imageFile?: string; // in .comp package: masks/<id>.png
}

export interface LayerEffectsData {
  readonly fillOpacity?: number; // 0..1 (fades layer pixels while keeping effects)
  readonly stroke?: {
    readonly enabled: boolean;
    readonly color: string;
    readonly width: number;
    readonly opacity: number;
    readonly position: "outside" | "center" | "inside";
  };
  readonly dropShadow?: {
    readonly enabled: boolean;
    readonly color: string;
    readonly opacity: number;
    readonly offsetX: number;
    readonly offsetY: number;
    readonly blur: number;
  };
  readonly outerGlow?: {
    readonly enabled: boolean;
    readonly color: string;
    readonly opacity: number;
    readonly blur: number;
  };
  readonly colorOverlay?: {
    readonly enabled: boolean;
    readonly color: string;
    readonly opacity: number;
  };
}

export interface StudioLayer {
  readonly id: string;
  readonly name: string;
  readonly kind: LayerKind;
  readonly parentId: string | null;
  readonly visible: boolean;
  readonly locked: boolean;
  readonly opacity: number; // 0..1
  readonly blendMode: BlendMode;
  readonly clippingMask: boolean;
  readonly transform: LayerTransform;
  // Raster / image payload
  readonly imageDataUrl?: string;
  readonly imageFile?: string; // .comp images/<id>.png
  // Typed payloads
  readonly text?: TextLayerData;
  readonly shape?: ShapeLayerData;
  readonly adjustment?: AdjustmentLayerData;
  readonly filter?: FilterLayerData;
  readonly mask?: LayerMaskData;
  readonly effects?: LayerEffectsData;
  // UI-only collapsed state for groups
  readonly collapsed?: boolean;
}

export interface SelectionState {
  readonly kind: "rect" | "ellipse" | "lasso" | "mask";
  readonly bounds: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  readonly points?: ReadonlyArray<readonly [number, number]>;
  readonly maskDataUrl?: string;
  readonly feather: number;
}

export interface StudioDocument {
  readonly id: string;
  readonly format: "com.compositor.project";
  readonly formatVersion: number;
  readonly title: string;
  readonly width: number;
  readonly height: number;
  readonly resolution: number; // PPI
  readonly backgroundColor: string; // "transparent" or hex
  readonly activeLayerId: string | null;
  readonly selectedLayerIds: ReadonlyArray<string>;
  readonly layers: ReadonlyArray<StudioLayer>; // bottom-to-top order (index 0 = bottom)
  readonly updatedAt: string;
}

export interface ProjectSummary {
  readonly id: string;
  readonly title: string;
  readonly width: number;
  readonly height: number;
  readonly layerCount: number;
  readonly updatedAt: string;
  readonly thumbnailUrl?: string;
}

export type StudioToolId =
  | "move"
  | "marquee-rect"
  | "marquee-ellipse"
  | "lasso"
  | "magic-wand"
  | "crop"
  | "brush"
  | "eraser"
  | "clone-stamp"
  | "spot-heal"
  | "blur"
  | "gradient"
  | "shape"
  | "text"
  | "eyedropper"
  | "hand"
  | "zoom";

export type BrushPresetId = "airbrush" | "pen" | "pencil" | "light";

export interface BrushSettings {
  readonly preset: BrushPresetId;
  readonly size: number;
  readonly hardness: number; // 0..1
  readonly opacity: number; // 0..1
  readonly smoothing: number; // 0..1
  readonly color: string;
  readonly secondaryColor: string;
}

export interface CanvasPreset {
  readonly id: string;
  readonly name: string;
  readonly category: "Social" | "Print" | "Web" | "Photo";
  readonly width: number;
  readonly height: number;
  readonly background: string;
}

export const CANVAS_PRESETS: ReadonlyArray<CanvasPreset> = [
  { id: "square", name: "Instagram Square", category: "Social", width: 1080, height: 1080, background: "#ffffff" },
  { id: "portrait", name: "Portrait 4:5", category: "Social", width: 1080, height: 1350, background: "#ffffff" },
  { id: "story", name: "Story / Reel 9:16", category: "Social", width: 1080, height: 1920, background: "#0f1115" },
  { id: "youtube", name: "YouTube Thumbnail", category: "Social", width: 1280, height: 720, background: "#111318" },
  { id: "og", name: "Open Graph Card", category: "Web", width: 1200, height: 630, background: "#0b0d12" },
  { id: "hero", name: "Desktop Hero 16:9", category: "Web", width: 1920, height: 1080, background: "#0b0d12" },
  { id: "poster", name: "Poster 3:4", category: "Print", width: 1500, height: 2000, background: "#faf8f5" },
  { id: "photo-hd", name: "Photo Canvas 2400×1600", category: "Photo", width: 2400, height: 1600, background: "transparent" },
];

import {
  BrushIcon,
  CropIcon,
  DropletIcon,
  EraserIcon,
  HandIcon,
  LassoIcon,
  MousePointer2Icon,
  PaintBucketIcon,
  PipetteIcon,
  SearchIcon,
  SparklesIcon,
  SquareDashedIcon,
  SquareIcon,
  StampIcon,
  TypeIcon,
  Wand2Icon,
} from "lucide-react";
import type { BrushSettings, StudioToolId } from "../types/document";

interface ToolDef {
  readonly id: StudioToolId;
  readonly label: string;
  readonly shortcut: string;
  readonly icon: typeof MousePointer2Icon;
  readonly group: number;
}

const TOOLS: ReadonlyArray<ToolDef> = [
  { id: "move", label: "Move & Transform", shortcut: "V", icon: MousePointer2Icon, group: 0 },
  { id: "marquee-rect", label: "Rectangular Marquee", shortcut: "M", icon: SquareDashedIcon, group: 1 },
  { id: "lasso", label: "Freehand Lasso", shortcut: "L", icon: LassoIcon, group: 1 },
  { id: "magic-wand", label: "Magic Wand Selection", shortcut: "W", icon: Wand2Icon, group: 1 },
  { id: "crop", label: "Crop Canvas", shortcut: "C", icon: CropIcon, group: 2 },
  { id: "brush", label: "Brush", shortcut: "B", icon: BrushIcon, group: 3 },
  { id: "eraser", label: "Eraser", shortcut: "E", icon: EraserIcon, group: 3 },
  { id: "spot-heal", label: "Spot Healing Brush", shortcut: "J", icon: SparklesIcon, group: 3 },
  { id: "clone-stamp", label: "Clone Stamp", shortcut: "S", icon: StampIcon, group: 3 },
  { id: "blur", label: "Blur Brush", shortcut: "R", icon: DropletIcon, group: 3 },
  { id: "gradient", label: "Gradient Fill", shortcut: "G", icon: PaintBucketIcon, group: 4 },
  { id: "shape", label: "Shape Tool", shortcut: "U", icon: SquareIcon, group: 4 },
  { id: "text", label: "Type Tool", shortcut: "T", icon: TypeIcon, group: 4 },
  { id: "eyedropper", label: "Eyedropper", shortcut: "I", icon: PipetteIcon, group: 5 },
  { id: "hand", label: "Hand (Pan)", shortcut: "H", icon: HandIcon, group: 5 },
  { id: "zoom", label: "Zoom", shortcut: "Z", icon: SearchIcon, group: 5 },
];

export function ToolRail(props: {
  readonly activeTool: StudioToolId;
  readonly onSelectTool: (tool: StudioToolId) => void;
  readonly brush: BrushSettings;
  readonly onChangeBrush: (patch: Partial<BrushSettings>) => void;
}) {
  let lastGroup = 0;

  return (
    <aside className="sd-toolrail" aria-label="Studio tools">
      <div className="sd-toolrail-list">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const showDivider = tool.group !== lastGroup;
          lastGroup = tool.group;
          const active = props.activeTool === tool.id;
          return (
            <div key={tool.id} className="sd-tool-wrap">
              {showDivider ? <div className="sd-tool-sep" /> : null}
              <button
                type="button"
                title={`${tool.label} (${tool.shortcut})`}
                aria-label={tool.label}
                aria-pressed={active}
                onClick={() => props.onSelectTool(tool.id)}
                className={`sd-tool-btn ${active ? "is-active" : ""}`}
              >
                <Icon className="sd-icon-sm" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Foreground / Background color swatches (Photoshop style: D reset, X swap) */}
      <div className="sd-swatch-stack" title="Foreground / Background color (X swap, D reset)">
        <label className="sd-swatch-bg" title="Background color">
          <input
            type="color"
            value={props.brush.secondaryColor}
            onChange={(e) => props.onChangeBrush({ secondaryColor: e.target.value })}
          />
          <span style={{ backgroundColor: props.brush.secondaryColor }} />
        </label>
        <label className="sd-swatch-fg" title="Foreground color">
          <input
            type="color"
            value={props.brush.color}
            onChange={(e) => props.onChangeBrush({ color: e.target.value })}
          />
          <span style={{ backgroundColor: props.brush.color }} />
        </label>
        <button
          type="button"
          className="sd-swatch-swap"
          title="Swap colors (X)"
          onClick={() =>
            props.onChangeBrush({
              color: props.brush.secondaryColor,
              secondaryColor: props.brush.color,
            })
          }
        >
          ⇄
        </button>
      </div>
    </aside>
  );
}

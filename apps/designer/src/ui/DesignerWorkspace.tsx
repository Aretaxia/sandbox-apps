import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DesignArtboardSummary,
  DesignLayerNode,
  DesignSelectedElement,
} from "../core/react/designWorkspaceStore";
import { DesignToolRail, type DesignCanvasToolId } from "./DesignToolRail";
import { FabricArtboardCanvas, type FabricArtboardHandle } from "./FabricArtboardCanvas";
import { Button, extensionServerFetch, getDesignExtensionSdk } from "./hostKit";

const PRESETS = [
  { label: "Social Square", width: 1080, height: 1080 },
  { label: "Poster / Story", width: 1080, height: 1920 },
  { label: "OG / YouTube", width: 1200, height: 630 },
  { label: "Desktop Hero", width: 1440, height: 900 },
] as const;

export function DesignerWorkspace() {
  const sdk = getDesignExtensionSdk();
  const fabricRef = useRef<FabricArtboardHandle | null>(null);
  const [artboards, setArtboards] = useState<ReadonlyArray<DesignArtboardSummary>>([]);
  const [activeArtboard, setActiveArtboard] = useState<DesignArtboardSummary | null>(null);
  const [activeTool, setActiveTool] = useState<DesignCanvasToolId>("select");
  const [layers, setLayers] = useState<ReadonlyArray<DesignLayerNode>>([]);
  const [selected, setSelected] = useState<DesignSelectedElement | null>(null);
  const [creating, setCreating] = useState(false);

  const loadArtboards = useCallback(async () => {
    const res = await extensionServerFetch("/artboards").catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json().catch(() => null)) as {
      readonly artboards?: ReadonlyArray<DesignArtboardSummary>;
    } | null;
    if (Array.isArray(data?.artboards)) {
      setArtboards(data.artboards);
    }
  }, []);

  useEffect(() => {
    void loadArtboards();
  }, [loadArtboards]);

  const handleCreate = async (preset: { readonly label: string; readonly width: number; readonly height: number }) => {
    setCreating(true);
    try {
      const res = await extensionServerFetch("/artboards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: `${preset.label} ${artboards.length + 1}`,
          width: preset.width,
          height: preset.height,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json().catch(() => null)) as {
        readonly artboard?: DesignArtboardSummary;
        readonly artboards?: ReadonlyArray<DesignArtboardSummary>;
      } | null;
      if (Array.isArray(data?.artboards)) {
        setArtboards(data.artboards);
      }
      if (data?.artboard) {
        setActiveArtboard(data.artboard);
      }
    } finally {
      setCreating(false);
    }
  };

  const handlePersistHtml = async (html: string) => {
    if (!activeArtboard) return;
    await extensionServerFetch(`/artboard-file/${encodeURIComponent(activeArtboard.fileName)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ html }),
    }).catch(() => undefined);
  };

  const handleExportPng = () => {
    const dataUrl = fabricRef.current?.exportPngDataUrl();
    if (!dataUrl || !activeArtboard) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${activeArtboard.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.click();
  };

  if (activeArtboard) {
    const artboardUrl = `/api/extensions/${encodeURIComponent(sdk.extensionId)}/srv/artboard-file/${encodeURIComponent(activeArtboard.fileName)}`;
    return (
      <div className="relative flex h-full min-h-0 flex-col bg-background">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3">
          <div className="flex items-center gap-2">
            <Button size="xs" variant="ghost" onClick={() => setActiveArtboard(null)}>
              All Artboards
            </Button>
            <span className="text-xs font-medium text-foreground">{activeArtboard.title}</span>
            <span className="text-[11px] text-muted-foreground">
              {activeArtboard.width}×{activeArtboard.height} · {layers.length} layers
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="xs" variant="outline" onClick={handleExportPng}>
              Export PNG
            </Button>
            <Button size="xs" variant="ghost" onClick={() => sdk.setWorkspaceMode("code")}>
              Back to Chat
            </Button>
          </div>
        </div>
        <div className="relative flex min-h-0 flex-1">
          <FabricArtboardCanvas
            ref={fabricRef}
            artboard={activeArtboard}
            artboardUrl={artboardUrl}
            fetchCredentials="include"
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            onLayersChange={setLayers}
            onSelectionChange={setSelected}
            onPersistHtml={(nextHtml) => void handlePersistHtml(nextHtml)}
          />
          <DesignToolRail
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            onInsertText={() => fabricRef.current?.insertText("Heading")}
            onInsertShape={(variant) => fabricRef.current?.insertShape(variant)}
            onInsertImage={(src) => fabricRef.current?.insertImage(src)}
            onSelectBackground={() => undefined}
            hasSelection={selected !== null}
            onDeleteSelected={() => fabricRef.current?.deleteSelected()}
            onExportPng={handleExportPng}
            onFitCanvas={() => fabricRef.current?.fitCanvas()}
            onNewArtboard={() => void handleCreate(PRESETS[0])}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-4">
        <span className="text-xs font-semibold text-foreground">Designer</span>
        <Button size="xs" variant="outline" onClick={() => sdk.setWorkspaceMode("code")}>
          Back to Chat
        </Button>
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 overflow-y-auto p-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">Graphic Designer</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Create posters, social graphics, hero backgrounds, and layered artboards with PNG export.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={creating}
              onClick={() => void handleCreate(preset)}
              className="flex flex-col items-start rounded-xl border border-border/75 bg-card/60 p-3.5 text-left transition-colors hover:bg-accent/50"
            >
              <span className="text-xs font-medium text-foreground">{preset.label}</span>
              <span className="mt-1 text-[11px] text-muted-foreground">
                {preset.width} × {preset.height}
              </span>
            </button>
          ))}
        </div>

        <div>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Your Artboards ({artboards.length})
          </h2>
          {artboards.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
              Pick a preset above to create your first artboard.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {artboards.map((artboard) => (
                <div
                  key={artboard.id}
                  className="flex flex-col justify-between rounded-xl border border-border/75 bg-card/60 p-3.5"
                >
                  <div>
                    <div className="text-xs font-medium text-foreground">{artboard.title}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {artboard.width} × {artboard.height}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="xs" variant="default" onClick={() => setActiveArtboard(artboard)}>
                      Open
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import type {
  DesignArtboardSummary,
  DesignCanvasToolId,
  DesignLayerNode,
  DesignSelectedElement,
} from "../core/react/designWorkspaceStore";
import { DesignSurfaceOverlay, setDesignOverlayTabId } from "./DesignSurfaceOverlay";
import { Button, getDesignExtensionSdk, SidebarChromeHeader } from "./hostKit";

interface DesignStoreSnapshot {
  readonly activeTool: DesignCanvasToolId;
  readonly layers: ReadonlyArray<DesignLayerNode>;
  readonly selected: DesignSelectedElement | null;
  readonly previewTabId: string | null;
  readonly previewUrl: string | null;
  readonly viewport: "desktop" | "tablet" | "mobile";
}

let store: DesignStoreSnapshot = {
  activeTool: "select",
  layers: [],
  selected: null,
  previewTabId: null,
  previewUrl: null,
  viewport: "desktop",
};

const storeListeners = new Set<() => void>();

function notifyStore() {
  for (const listener of storeListeners) listener();
}

export function setDesignStorePatch(patch: Partial<DesignStoreSnapshot>) {
  store = { ...store, ...patch };
  notifyStore();
}

export function openDesignArtboard(_artboard: DesignArtboardSummary) {
  notifyStore();
}

export function useDesignWorkspaceStore(): DesignStoreSnapshot {
  const [, setTick] = useState(0);
  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    storeListeners.add(listener);
    return () => {
      storeListeners.delete(listener);
    };
  }, []);
  return store;
}

export function DesignWorkspaceCanvas() {
  const sdk = getDesignExtensionSdk();
  const state = useDesignWorkspaceStore();
  const [urlInput, setUrlInput] = useState(state.previewUrl ?? "http://127.0.0.1:5173");

  const handleOpenUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    setDesignOverlayTabId(state.previewTabId ?? "liveui-preview");
    setDesignStorePatch({ previewUrl: normalized, previewTabId: state.previewTabId ?? "liveui-preview" });
  };

  const frameWidth =
    state.viewport === "mobile" ? "390px" : state.viewport === "tablet" ? "820px" : "100%";

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-xs font-semibold text-foreground">LiveUI</span>
          <form
            className="flex min-w-0 flex-1 max-w-md items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              handleOpenUrl();
            }}
          >
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="http://localhost:3000"
              className="h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-foreground outline-none focus:border-primary"
            />
            <Button size="xs" variant="default" type="submit">
              Inspect
            </Button>
          </form>
        </div>
        <div className="flex items-center gap-1.5">
          {(["desktop", "tablet", "mobile"] as const).map((vp) => (
            <Button
              key={vp}
              size="xs"
              variant={state.viewport === vp ? "secondary" : "ghost"}
              onClick={() => setDesignStorePatch({ viewport: vp })}
            >
              {vp[0]!.toUpperCase() + vp.slice(1)}
            </Button>
          ))}
          <Button size="xs" variant="outline" onClick={() => sdk.setWorkspaceMode("code")}>
            Back to Chat
          </Button>
        </div>
      </div>

      {state.previewUrl ? (
        <div className="relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto bg-muted/20 p-3">
          <div
            className="relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]"
            style={{ width: frameWidth }}
          >
            <iframe
              title="LiveUI Target"
              src={state.previewUrl}
              className="h-full w-full border-0 bg-white"
            />
            <DesignSurfaceOverlay tabId={state.previewTabId ?? "liveui-preview"} />
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            LiveUI Visual Editor
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Enter your running app URL above (e.g. <code>http://localhost:3000</code> or{" "}
            <code>http://127.0.0.1:5173</code>) to inspect elements, preview responsive viewports,
            and edit UI visually with your Sandbox AI.
          </p>
          <Button size="sm" variant="default" onClick={handleOpenUrl}>
            Open {urlInput}
          </Button>
        </div>
      )}
    </div>
  );
}

export function DesignSidebarPanel() {
  const state = useDesignWorkspaceStore();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <SidebarChromeHeader title="LiveUI Inspector" />
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-xs">
        <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5">
          <div className="text-[11px] font-medium text-muted-foreground">Target URL</div>
          <div className="mt-1 truncate text-xs text-foreground">
            {state.previewUrl ?? "No site loaded yet"}
          </div>
        </div>
        <div className="font-medium text-muted-foreground">Layers ({state.layers.length})</div>
        {state.layers.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">
            Inspect a running site to browse its live UI layers.
          </p>
        ) : (
          state.layers.map((layer) => (
            <div
              key={layer.id}
              className="truncate rounded px-2 py-1 text-[11px] text-foreground/90"
            >
              {layer.name || layer.kind}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

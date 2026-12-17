import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DesignArtboardSummary,
  DesignCanvasToolId,
  DesignLayerNode,
  DesignSelectedElement,
} from "../core/react/designWorkspaceStore";
import { DesignSurfaceOverlay, setDesignOverlayTabId } from "./DesignSurfaceOverlay";
import { DesignToolRail } from "./DesignToolRail";
import { FabricArtboardCanvas, type FabricArtboardHandle } from "./FabricArtboardCanvas";
import {
  Button,
  extensionServerFetch,
  getDesignExtensionSdk,
  SidebarChromeHeader,
  useActiveExtensionScope,
} from "./hostKit";

interface DesignStoreSnapshot {
  readonly artboards: ReadonlyArray<DesignArtboardSummary>;
  readonly activeArtboard: DesignArtboardSummary | null;
  readonly activeTool: DesignCanvasToolId;
  readonly layers: ReadonlyArray<DesignLayerNode>;
  readonly selected: DesignSelectedElement | null;
  readonly previewTabId: string | null;
  readonly previewUrl: string | null;
  readonly surfaceKind: "home" | "artboard" | "preview";
}

let store: DesignStoreSnapshot = {
  artboards: [],
  activeArtboard: null,
  activeTool: "select",
  layers: [],
  selected: null,
  previewTabId: null,
  previewUrl: null,
  surfaceKind: "home",
};

const storeListeners = new Set<() => void>();

function notifyStore() {
  for (const listener of storeListeners) listener();
}

export function setDesignStorePatch(patch: Partial<DesignStoreSnapshot>) {
  store = { ...store, ...patch };
  notifyStore();
}

export function openDesignArtboard(artboard: DesignArtboardSummary) {
  store = { ...store, activeArtboard: artboard, surfaceKind: "artboard" };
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

export async function refreshDesignArtboards(workspaceRoot: string | null): Promise<void> {
  const scope = workspaceRoot ? "project" : "studio";
  const query = new URLSearchParams({
    scope,
    ...(workspaceRoot ? { workspaceRoot } : {}),
  });
  const res = await extensionServerFetch(`/artboards?${query.toString()}`).catch(() => null);
  if (!res?.ok) return;
  const data = (await res.json().catch(() => null)) as {
    readonly artboards?: ReadonlyArray<DesignArtboardSummary>;
  } | null;
  if (data?.artboards) {
    setDesignStorePatch({ artboards: data.artboards });
  }
}

export function DesignWorkspaceCanvas() {
  const sdk = getDesignExtensionSdk();
  const scope = useActiveExtensionScope();
  const state = useDesignWorkspaceStore();
  const fabricRef = useRef<FabricArtboardHandle | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const handoff = sdk.workspace.consumeHandoff<{
      readonly artboard?: DesignArtboardSummary;
      readonly tabId?: string;
      readonly url?: string;
    }>("design");
    if (handoff?.artboard) {
      openDesignArtboard(handoff.artboard);
    } else if (handoff?.tabId) {
      setDesignOverlayTabId(handoff.tabId);
      setDesignStorePatch({
        previewTabId: handoff.tabId,
        previewUrl: handoff.url ?? null,
        surfaceKind: "preview",
      });
    }
  }, [sdk]);

  useEffect(() => {
    void refreshDesignArtboards(scope.workspaceRoot);
  }, [scope.workspaceRoot]);

  const handleCreateArtboard = useCallback(async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await extensionServerFetch("/artboards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scope: scope.workspaceRoot ? "project" : "studio",
          ...(scope.workspaceRoot ? { workspaceRoot: scope.workspaceRoot } : {}),
          preset: "custom",
          title: `Artboard ${store.artboards.length + 1}`,
          width: 1080,
          height: 1350,
        }),
      });
      const data = res.ok
        ? ((await res.json().catch(() => null)) as {
            readonly artboard?: DesignArtboardSummary;
          } | null)
        : null;
      if (data?.artboard) {
        await refreshDesignArtboards(scope.workspaceRoot);
        openDesignArtboard(data.artboard);
      }
    } finally {
      setCreating(false);
    }
  }, [creating, scope.workspaceRoot]);

  const handlePersistHtml = useCallback(
    (nextHtml: string) => {
      if (!state.activeArtboard) return;
      void extensionServerFetch("/artboards/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scope: scope.workspaceRoot ? "project" : "studio",
          ...(scope.workspaceRoot ? { workspaceRoot: scope.workspaceRoot } : {}),
          fileName: state.activeArtboard.fileName,
          html: nextHtml,
        }),
      });
    },
    [scope.workspaceRoot, state.activeArtboard],
  );

  if (
    state.surfaceKind === "preview" &&
    state.previewTabId &&
    scope.environmentId &&
    scope.threadId
  ) {
    const Surface = sdk.preview.Surface;
    return (
      <div className="flex h-full min-h-0 flex-col bg-background">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3">
          <span className="text-xs font-medium text-foreground">
            Live Preview Inspector {state.previewUrl ? `— ${state.previewUrl}` : ""}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="xs"
              variant="outline"
              onClick={() => setDesignStorePatch({ surfaceKind: "home" })}
            >
              Design Home
            </Button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          <Surface
            environmentId={scope.environmentId as never}
            threadId={scope.threadId}
            tabId={state.previewTabId}
            visible
            interceptPointer
            overlay={DesignSurfaceOverlay}
          />
        </div>
      </div>
    );
  }

  if (state.surfaceKind === "artboard" && state.activeArtboard) {
    const artboard = state.activeArtboard;
    const artboardUrl = `/api/extensions/${encodeURIComponent(sdk.extensionId)}/srv/artboard-file/${encodeURIComponent(artboard.fileName)}`;
    return (
      <div className="relative flex h-full min-h-0 flex-col bg-background">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-3">
          <div className="flex items-center gap-2">
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setDesignStorePatch({ surfaceKind: "home", activeArtboard: null })}
            >
              All Artboards
            </Button>
            <span className="text-xs font-medium text-foreground">{artboard.title}</span>
            <span className="text-[11px] text-muted-foreground">
              {artboard.width}×{artboard.height}
            </span>
          </div>
          <Button size="xs" variant="outline" onClick={() => sdk.setWorkspaceMode("code")}>
            Back to Build
          </Button>
        </div>
        <div className="relative flex min-h-0 flex-1">
          <FabricArtboardCanvas
            ref={fabricRef}
            artboard={artboard}
            artboardUrl={artboardUrl}
            fetchCredentials="include"
            activeTool={state.activeTool}
            onSelectTool={(tool) => setDesignStorePatch({ activeTool: tool })}
            onLayersChange={(layers) => setDesignStorePatch({ layers })}
            onSelectionChange={(selected) => setDesignStorePatch({ selected })}
            onPersistHtml={(nextHtml) => handlePersistHtml(nextHtml)}
          />
          <DesignToolRail
            activeTool={state.activeTool}
            onSelectTool={(tool) => setDesignStorePatch({ activeTool: tool })}
            onInsertShape={(variant) => fabricRef.current?.insertShape(variant)}
            onInsertText={() => fabricRef.current?.insertText("Heading")}
            onResetView={() => fabricRef.current?.fitCanvas()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/60 px-4">
        <span className="text-xs font-semibold text-foreground">Design Studio</span>
        <div className="flex items-center gap-2">
          <Button
            size="xs"
            variant="default"
            disabled={creating}
            onClick={() => void handleCreateArtboard()}
          >
            {creating ? "Creating..." : "New Artboard"}
          </Button>
          <Button size="xs" variant="outline" onClick={() => sdk.setWorkspaceMode("code")}>
            Switch to Build
          </Button>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 overflow-y-auto p-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">Design Studio</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Create interactive artboards or inspect live app previews—running as a standalone Design
            Mode DLC.
          </p>
        </div>
        {state.artboards.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border/80 bg-card/40 p-6">
            <p className="text-sm font-medium text-foreground">No artboards yet</p>
            <p className="text-xs text-muted-foreground">
              Create your first artboard to sketch layouts, or open any app preview in Design Mode.
            </p>
            <Button
              size="sm"
              variant="default"
              disabled={creating}
              onClick={() => void handleCreateArtboard()}
            >
              Create Artboard
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.artboards.map((artboard) => (
              <button
                key={artboard.fileName}
                type="button"
                onClick={() => openDesignArtboard(artboard)}
                className="flex cursor-pointer flex-col items-start justify-between rounded-xl border border-border/75 bg-card/60 p-4 text-left transition-colors hover:bg-accent/50"
              >
                <span className="text-sm font-medium text-foreground">{artboard.title}</span>
                <span className="mt-2 text-[11px] text-muted-foreground">
                  {artboard.width}×{artboard.height} · {artboard.preset}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DesignSidebarPanel() {
  const state = useDesignWorkspaceStore();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <SidebarChromeHeader title="Design Explorer" />
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-medium text-muted-foreground">Artboards</span>
          <span className="text-[11px] text-muted-foreground">{state.artboards.length}</span>
        </div>
        {state.artboards.map((artboard) => (
          <button
            key={artboard.fileName}
            type="button"
            onClick={() => openDesignArtboard(artboard)}
            className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-accent"
          >
            <span className="truncate font-medium text-foreground">{artboard.title}</span>
            <span className="text-[10px] text-muted-foreground">
              {artboard.width}×{artboard.height}
            </span>
          </button>
        ))}
        {state.layers.length > 0 ? (
          <>
            <div className="mt-2 font-medium text-muted-foreground">Layers</div>
            {state.layers.map((layer) => (
              <div
                key={layer.id}
                className="truncate rounded px-2 py-1 text-[11px] text-foreground/90"
              >
                {layer.name || layer.kind}
              </div>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import type { ServerBrowserHandle } from "../../../../apps/web/src/browser/ServerBrowserSurface";
import type {
  DesignArtboardSummary,
  DesignCanvasToolId,
  DesignLayerNode,
  DesignSelectedElement,
} from "../core/react/designWorkspaceStore";
import type { LiveProp } from "../core/live-edit/live-fields";
import { DesignRightPanel } from "./DesignRightPanel";
import {
  clearDesignOverlaySelection,
  DesignSurfaceOverlay,
  registerOverlaySelectHandler,
  setDesignOverlaySelectedBox,
  setDesignOverlayTabId,
  type PickedOverlayElement,
} from "./DesignSurfaceOverlay";
import {
  Button,
  extensionServerFetch,
  getDesignExtensionSdk,
  SidebarChromeHeader,
  useActiveExtensionScope,
} from "./hostKit";

interface PreviewServerStatus {
  readonly status: "idle" | "starting" | "running" | "error" | "no-script";
  readonly url: string | null;
  readonly command: string | null;
  readonly error: string | null;
}

interface DesignStoreSnapshot {
  readonly activeTool: DesignCanvasToolId;
  readonly layers: ReadonlyArray<DesignLayerNode>;
  readonly selected: DesignSelectedElement | null;
  readonly previewTabId: string | null;
  readonly previewUrl: string | null;
  readonly viewport: "desktop" | "tablet" | "mobile";
  readonly pickActive: boolean;
  readonly serverStatus: PreviewServerStatus["status"];
  readonly serverError: string | null;
  readonly saveError: string | null;
}

const LIVEUI_TAB_ID = "liveui-preview";

let store: DesignStoreSnapshot = {
  activeTool: "select",
  layers: [],
  selected: null,
  previewTabId: LIVEUI_TAB_ID,
  previewUrl: null,
  viewport: "desktop",
  pickActive: true,
  serverStatus: "idle",
  serverError: null,
  saveError: null,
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

function projectNameFromRoot(workspaceRoot: string | null | undefined): string {
  if (!workspaceRoot) return "No project";
  const parts = workspaceRoot.split(/[/\\]/).filter(Boolean);
  return parts.at(-1) ?? workspaceRoot;
}

function toSelectedElement(el: PickedOverlayElement): DesignSelectedElement {
  return {
    source: el.source ?? null,
    label: el.label ?? el.tagName ?? null,
    componentName: el.componentName ?? null,
    tagName: el.tagName ?? null,
    className: el.className ?? null,
    textContent: el.textContent ?? null,
    computedStyles: el.computedStyles ?? null,
    selector: el.selector ?? null,
  };
}

async function fetchLayersIntoStore(threadId: string, tabId: string): Promise<void> {
  const res = await extensionServerFetch("/layers", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ threadId, tabId }),
  }).catch(() => null);
  if (!res?.ok) return;
  const data = (await res.json().catch(() => null)) as {
    layers?: ReadonlyArray<DesignLayerNode>;
  } | null;
  if (Array.isArray(data?.layers)) {
    setDesignStorePatch({ layers: data.layers });
  }
}

export function DesignWorkspaceCanvas() {
  const sdk = getDesignExtensionSdk();
  const scope = useActiveExtensionScope();
  const state = useDesignWorkspaceStore();
  const [urlInput, setUrlInput] = useState(state.previewUrl ?? "");
  const [aiPrompt, setAiPrompt] = useState("");
  const startedRootRef = useRef<string | null>(null);
  const surfaceRef = useRef<ServerBrowserHandle | null>(null);
  const lastNavigatedUrlRef = useRef<string | null>(null);
  const controlNavigatedRef = useRef<string | null>(null);

  const threadId = scope.threadId ?? "liveui-default";
  const tabId = state.previewTabId ?? LIVEUI_TAB_ID;
  const Surface = sdk.preview.Surface;

  const refreshLayers = useCallback(() => {
    void fetchLayersIntoStore(threadId, tabId);
  }, [threadId, tabId]);

  useEffect(() => {
    setDesignOverlayTabId(tabId);
    registerOverlaySelectHandler((element) => {
      setDesignStorePatch({
        selected: toSelectedElement(element),
        saveError: null,
      });
    });
    return () => {
      registerOverlaySelectHandler(null);
    };
  }, [tabId]);

  const navigateSurface = useCallback((url: string) => {
    lastNavigatedUrlRef.current = url;
    clearDesignOverlaySelection();
    surfaceRef.current?.navigate(url);
  }, []);

  const startActiveProject = useCallback(
    async (workspaceRoot: string) => {
      setDesignStorePatch({ serverStatus: "starting", serverError: null });
      const res = await extensionServerFetch("/preview/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspaceRoot }),
      }).catch(() => null);
      if (!res?.ok) {
        setDesignStorePatch({
          serverStatus: "error",
          serverError: "Could not start the project dev server automatically.",
        });
        return;
      }
      const snap = (await res.json().catch(() => null)) as PreviewServerStatus | null;
      if (!snap) return;
      setDesignStorePatch({
        serverStatus: snap.status,
        serverError: snap.error,
        ...(snap.url ? { previewUrl: snap.url, previewTabId: LIVEUI_TAB_ID } : {}),
      });
      if (snap.url) {
        setUrlInput(snap.url);
        setDesignOverlayTabId(LIVEUI_TAB_ID);
        navigateSurface(snap.url);
      }
    },
    [navigateSurface],
  );

  useEffect(() => {
    const root = scope.workspaceRoot;
    if (!root || startedRootRef.current === root) return;
    startedRootRef.current = root;
    void startActiveProject(root);
  }, [scope.workspaceRoot, startActiveProject]);

  useEffect(() => {
    if (state.serverStatus !== "starting" || !scope.workspaceRoot) return;
    const timer = window.setInterval(() => {
      void extensionServerFetch(
        `/preview/status?workspaceRoot=${encodeURIComponent(scope.workspaceRoot!)}`,
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((snap: PreviewServerStatus | null) => {
          if (!snap) return;
          setDesignStorePatch({
            serverStatus: snap.status,
            serverError: snap.error,
            ...(snap.url ? { previewUrl: snap.url, previewTabId: LIVEUI_TAB_ID } : {}),
          });
          if (snap.url) {
            setUrlInput(snap.url);
            setDesignOverlayTabId(LIVEUI_TAB_ID);
            navigateSurface(snap.url);
          }
        })
        .catch(() => undefined);
    }, 900);
    return () => window.clearInterval(timer);
  }, [scope.workspaceRoot, state.serverStatus, navigateSurface]);

  useEffect(() => {
    if (state.previewUrl && state.previewUrl !== lastNavigatedUrlRef.current) {
      navigateSurface(state.previewUrl);
    }
  }, [state.previewUrl, navigateSurface]);

  const handleOpenUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    setDesignOverlayTabId(LIVEUI_TAB_ID);
    setDesignStorePatch({ previewUrl: normalized, previewTabId: LIVEUI_TAB_ID });
    navigateSurface(normalized);
  };

  const applyEdit = async (payload: {
    readonly css?: Record<string, string>;
    readonly style?: { readonly prop: LiveProp; readonly value: string };
    readonly text?: string;
    readonly removeClass?: string;
    readonly reorder?: "up" | "down";
    readonly summary: string;
  }) => {
    const selected = state.selected;
    if (!selected) {
      setDesignStorePatch({
        saveError: "Click any element on the page first to edit its styles or text.",
      });
      return;
    }

    setDesignStorePatch({ saveError: null });

    if (selected.selector && (payload.css || typeof payload.text === "string")) {
      void extensionServerFetch("/preview/apply-dom", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          threadId,
          tabId,
          selector: selected.selector,
          ...(payload.css ? { css: payload.css } : {}),
          ...(typeof payload.text === "string" ? { text: payload.text } : {}),
        }),
      }).catch(() => undefined);
    }

    if (!scope.workspaceRoot || !selected.source) {
      setDesignStorePatch({
        saveError:
          "Live preview updated. This element has no source-map tag — use 'Apply with AI' below to write it to code.",
      });
      return;
    }

    const res = await extensionServerFetch("/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workspaceRoot: scope.workspaceRoot,
        source: selected.source,
        ...payload,
      }),
    }).catch(() => null);
    if (!res?.ok) {
      setDesignStorePatch({ saveError: "Failed to write visual edit to source file." });
    }
  };

  const handleAiPrompt = async () => {
    const prompt = aiPrompt.trim();
    if (!prompt) return;
    setAiPrompt("");
    await sdk.agent.openWithContext({
      prompt,
      context: {
        workspaceRoot: scope.workspaceRoot,
        previewUrl: state.previewUrl,
        selected: state.selected,
      },
    });
  };

  const frameWidth =
    state.viewport === "mobile" ? "390px" : state.viewport === "tablet" ? "820px" : "100%";
  const projectLabel = projectNameFromRoot(scope.workspaceRoot);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 text-xs font-medium text-foreground">
            <span
              className={`size-1.5 rounded-full ${
                state.serverStatus === "running" || state.previewUrl
                  ? "bg-emerald-500"
                  : state.serverStatus === "starting"
                    ? "bg-amber-400"
                    : "bg-muted-foreground/50"
              }`}
            />
            <span className="max-w-36 truncate">{projectLabel}</span>
          </span>
          <form
            className="flex min-w-0 max-w-sm flex-1 items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              handleOpenUrl();
            }}
          >
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={
                state.serverStatus === "starting"
                  ? "Starting project dev server…"
                  : "http://localhost:3000"
              }
              className="h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2.5 text-xs text-foreground outline-none focus:border-primary"
            />
            <Button size="xs" variant="outline" type="submit">
              Go
            </Button>
          </form>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant={state.pickActive ? "default" : "outline"}
            onClick={() => setDesignStorePatch({ pickActive: !state.pickActive })}
            title={
              state.pickActive
                ? "Click elements on the page to select & edit"
                : "Interact with the live website normally"
            }
          >
            {state.pickActive ? "Select" : "Interact"}
          </Button>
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
          {scope.workspaceRoot ? (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => void startActiveProject(scope.workspaceRoot!)}
            >
              Restart
            </Button>
          ) : null}
          <Button size="xs" variant="outline" onClick={() => sdk.setWorkspaceMode("code")}>
            Back to Chat
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/20">
          {state.previewUrl ? (
            <div className="relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto p-3">
              <div
                className="relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]"
                style={{ width: frameWidth }}
              >
                {scope.environmentId ? (
                  <Surface
                    key={`${scope.environmentId}:${threadId}:${tabId}`}
                    ref={surfaceRef}
                    environmentId={scope.environmentId}
                    threadId={threadId}
                    tabId={tabId}
                    visible={true}
                    hideControlBar={true}
                    interceptPointer={state.pickActive}
                    overlay={state.pickActive ? DesignSurfaceOverlay : undefined}
                    onFirstFrame={refreshLayers}
                    onControl={(control) => {
                      if (
                        control?.controller === "you" &&
                        state.previewUrl &&
                        controlNavigatedRef.current !== state.previewUrl
                      ) {
                        controlNavigatedRef.current = state.previewUrl;
                        surfaceRef.current?.navigate(state.previewUrl);
                      }
                    }}
                    className="h-full w-full"
                  />
                ) : (
                  <iframe
                    title="LiveUI Target"
                    src={state.previewUrl}
                    className="h-full w-full border-0 bg-white"
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <h1 className="text-base font-semibold text-foreground">
                {state.serverStatus === "starting"
                  ? `Starting ${projectLabel}…`
                  : scope.workspaceRoot
                    ? `Ready to inspect ${projectLabel}`
                    : "Open a project or URL in LiveUI"}
              </h1>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {state.serverError
                  ? state.serverError
                  : state.serverStatus === "no-script"
                    ? "No dev script found in package.json. Enter a running URL above or ask your Sandbox AI to set up and run this project."
                    : "LiveUI automatically starts your active project's dev server so you can inspect elements and edit styles straight into code."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {scope.workspaceRoot ? (
                  <Button
                    size="sm"
                    variant="default"
                    disabled={state.serverStatus === "starting"}
                    onClick={() => void startActiveProject(scope.workspaceRoot!)}
                  >
                    {state.serverStatus === "starting" ? "Starting…" : `Start ${projectLabel}`}
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void sdk.agent.openWithContext({
                      prompt: `Set up and start ${projectLabel} so I can inspect and visually edit it in LiveUI.`,
                    })
                  }
                >
                  Set up with AI
                </Button>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAiPrompt();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-border/60 bg-background/95 px-3 py-2"
          >
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ask AI to edit this page (e.g. 'Make the hero heading bolder and add more breathing room')…"
              className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-muted/40 px-3 text-xs text-foreground outline-none focus:border-primary"
            />
            <Button size="sm" variant="default" type="submit" disabled={!aiPrompt.trim()}>
              Apply with AI
            </Button>
          </form>
        </div>

        <DesignRightPanel
          inspectorProps={{
            selectedSource: state.selected?.source ?? null,
            selectedLabel: state.selected?.label ?? null,
            selectedTagName: state.selected?.tagName ?? null,
            selectedClassName: state.selected?.className ?? null,
            selectedText: state.selected?.textContent ?? null,
            selectedStyles: state.selected?.computedStyles ?? null,
            pickActive: state.pickActive,
            activeWorkspaceRoot: scope.workspaceRoot ?? null,
            saveError: state.saveError,
            onDismissSaveError: () => setDesignStorePatch({ saveError: null }),
            onPickElement: () => setDesignStorePatch({ pickActive: !state.pickActive }),
            onApplyCss: (css, summary) => void applyEdit({ css, summary }),
            onApplyStyle: (prop, value) =>
              void applyEdit({ style: { prop, value }, summary: `Update ${prop}` }),
            onApplyText: (text) => void applyEdit({ text, summary: "Update text" }),
            onRemoveClass: (removeClass) =>
              void applyEdit({ removeClass, summary: `Remove ${removeClass}` }),
            onReorderSibling: (reorder) =>
              void applyEdit({ reorder, summary: `Move block ${reorder}` }),
          }}
        />
      </div>
    </div>
  );
}

export function DesignSidebarPanel() {
  const scope = useActiveExtensionScope();
  const state = useDesignWorkspaceStore();
  const threadId = scope.threadId ?? "liveui-default";
  const tabId = state.previewTabId ?? LIVEUI_TAB_ID;

  const selectLayer = (layer: DesignLayerNode) => {
    if (!layer.selector) return;
    void extensionServerFetch("/pick", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        threadId,
        tabId,
        selector: layer.selector,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { element?: PickedOverlayElement | null } | null) => {
        if (!data?.element) return;
        if (data.element.rect) {
          setDesignOverlaySelectedBox({
            ...data.element.rect,
            label: data.element.label ?? data.element.tagName ?? null,
          });
        }
        setDesignStorePatch({
          selected: toSelectedElement(data.element),
          saveError: null,
        });
      })
      .catch(() => undefined);
  };

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar/95">
      <SidebarChromeHeader title="Layers" />
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2.5 text-xs">
        <div className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-2">
          <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Target
          </div>
          <div className="mt-0.5 truncate text-xs text-foreground">
            {state.previewUrl ?? "Not started"}
          </div>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[11px] font-medium text-muted-foreground">
            Elements ({state.layers.length})
          </span>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => void fetchLayersIntoStore(threadId, tabId)}
          >
            Refresh
          </Button>
        </div>
        {state.layers.length === 0 ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Click elements on the live site or hit Refresh once the page loads.
          </p>
        ) : (
          <div className="flex flex-col gap-0.5">
            {state.layers.map((layer) => {
              const isSelected =
                Boolean(layer.selector) && state.selected?.selector === layer.selector;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => selectLayer(layer)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                    isSelected
                      ? "bg-primary/15 text-foreground font-medium"
                      : "text-foreground/85 hover:bg-accent/60"
                  }`}
                >
                  <span className="truncate">{layer.label || layer.tag}</span>
                  {layer.kind ? (
                    <span className="shrink-0 text-[10px] text-muted-foreground">{layer.kind}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

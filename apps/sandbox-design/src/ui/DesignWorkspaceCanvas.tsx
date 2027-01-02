import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DesignArtboardSummary,
  DesignCanvasToolId,
  DesignLayerNode,
  DesignSelectedElement,
} from "../core/react/designWorkspaceStore";
import type { LiveProp } from "../core/live-edit/live-fields";
import { DesignRightPanel } from "./DesignRightPanel";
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
  readonly proxyUrl?: string | null;
  readonly command: string | null;
  readonly error: string | null;
}

interface BreadcrumbNode {
  readonly label: string;
  readonly selector: string;
}

type LiveSelectedElement = DesignSelectedElement & {
  readonly parentHorizontal?: boolean;
  readonly similarCount?: number;
  readonly breadcrumbNodes?: ReadonlyArray<BreadcrumbNode>;
};

interface PageCheckIssue {
  readonly id: string;
  readonly kind: string;
  readonly message: string;
  readonly label: string;
  readonly selector: string;
}

interface DiscoveredProject {
  readonly name: string;
  readonly path: string;
  readonly kind: "node" | "static";
}

interface DesignStoreSnapshot {
  readonly activeTool: DesignCanvasToolId;
  readonly activeWorkspaceRoot: string | null;
  readonly layers: ReadonlyArray<DesignLayerNode>;
  readonly selected: LiveSelectedElement | null;
  readonly previewUrl: string | null;
  readonly proxyUrl: string | null;
  readonly iframeRevision: number;
  readonly viewport: "desktop" | "tablet" | "mobile";
  readonly pickActive: boolean;
  readonly serverStatus: PreviewServerStatus["status"];
  readonly serverError: string | null;
  readonly saveError: string | null;
  readonly applyToSimilar: boolean;
  readonly checkIssues: ReadonlyArray<PageCheckIssue> | null;
}

let store: DesignStoreSnapshot = {
  activeTool: "select",
  activeWorkspaceRoot: null,
  layers: [],
  selected: null,
  previewUrl: null,
  proxyUrl: null,
  iframeRevision: 0,
  viewport: "desktop",
  pickActive: true,
  serverStatus: "idle",
  serverError: null,
  saveError: null,
  applyToSimilar: false,
  checkIssues: null,
};

const storeListeners = new Set<() => void>();
let activeIframeWindow: Window | null = null;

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

export function getDesignWorkspaceState(): DesignStoreSnapshot {
  return store;
}

export function postToPreviewIframe(message: Record<string, unknown>) {
  activeIframeWindow?.postMessage(message, "*");
}

function isScratchWorkspaceRoot(workspaceRoot: string | null | undefined): boolean {
  if (!workspaceRoot) return false;
  const normalized = workspaceRoot.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  return normalized.endsWith("/scratch") || normalized.includes("/userdata/scratch");
}

function projectNameFromRoot(workspaceRoot: string | null | undefined): string {
  if (!workspaceRoot || isScratchWorkspaceRoot(workspaceRoot)) return "Pick project";
  const parts = workspaceRoot.split(/[/\\]/).filter(Boolean);
  return parts.at(-1) ?? workspaceRoot;
}

export function DesignWorkspaceCanvas() {
  const sdk = getDesignExtensionSdk();
  const scope = useActiveExtensionScope();
  const state = useDesignWorkspaceStore();
  const [urlInput, setUrlInput] = useState(state.previewUrl ?? "");
  const [aiPrompt, setAiPrompt] = useState("");
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(true);
  const [projects, setProjects] = useState<ReadonlyArray<DiscoveredProject>>([]);
  const [customPathInput, setCustomPathInput] = useState("");
  const startedRootRef = useRef<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const safeScopeRoot =
    scope.workspaceRoot && !isScratchWorkspaceRoot(scope.workspaceRoot)
      ? scope.workspaceRoot
      : null;
  const safeActiveRoot =
    state.activeWorkspaceRoot && !isScratchWorkspaceRoot(state.activeWorkspaceRoot)
      ? state.activeWorkspaceRoot
      : null;
  const effectiveWorkspaceRoot = safeActiveRoot ?? safeScopeRoot ?? null;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object") return;
      if (data.type === "liveui:ready") {
        if (Array.isArray(data.layers)) {
          setDesignStorePatch({ layers: data.layers as ReadonlyArray<DesignLayerNode> });
        }
        postToPreviewIframe({ type: "liveui:set-mode", pickActive: store.pickActive });
      } else if (data.type === "liveui:layers" && Array.isArray(data.layers)) {
        setDesignStorePatch({ layers: data.layers as ReadonlyArray<DesignLayerNode> });
      } else if (data.type === "liveui:checks-result" && Array.isArray(data.issues)) {
        setDesignStorePatch({ checkIssues: data.issues as ReadonlyArray<PageCheckIssue> });
      } else if (data.type === "liveui:selected" && data.element) {
        setDesignStorePatch({
          selected: data.element as LiveSelectedElement,
          saveError: null,
        });
      } else if (data.type === "liveui:reorder-request" && data.element) {
        const el = data.element as LiveSelectedElement;
        const direction = data.direction === "up" || data.direction === "down" ? data.direction : null;
        if (direction && effectiveWorkspaceRoot && el.source) {
          void extensionServerFetch("/apply", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              workspaceRoot: effectiveWorkspaceRoot,
              source: el.source,
              reorder: direction,
              summary: `Move block ${direction}`,
            }),
          }).catch(() => undefined);
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [effectiveWorkspaceRoot]);

  useEffect(() => {
    postToPreviewIframe({ type: "liveui:set-mode", pickActive: state.pickActive });
  }, [state.pickActive]);

  const startActiveProject = useCallback(async (workspaceRoot: string) => {
    setDesignStorePatch({
      activeWorkspaceRoot: workspaceRoot,
      serverStatus: "starting",
      serverError: null,
      checkIssues: null,
    });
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
      ...(snap.url ? { previewUrl: snap.url } : {}),
      ...(snap.proxyUrl ? { proxyUrl: snap.proxyUrl, iframeRevision: store.iframeRevision + 1 } : {}),
    });
    if (snap.url) setUrlInput(snap.url);
  }, []);

  const attachPreviewUrl = useCallback(
    async (rawUrl: string, workspaceRootOverride?: string | null) => {
      const trimmed = rawUrl.trim();
      if (!trimmed) return;
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
      setUrlInput(normalized);
      const validRoot =
        workspaceRootOverride && !isScratchWorkspaceRoot(workspaceRootOverride)
          ? workspaceRootOverride
          : undefined;
      if (validRoot) {
        startedRootRef.current = validRoot;
      }
      setDesignStorePatch({
        ...(validRoot ? { activeWorkspaceRoot: validRoot } : {}),
        previewUrl: normalized,
        serverStatus: "running",
        serverError: null,
        layers: [],
        selected: null,
        checkIssues: null,
      });
      const res = await extensionServerFetch("/preview/proxy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      }).catch(() => null);
      const data = (await res?.json().catch(() => null)) as { proxyUrl?: string | null } | null;
      setDesignStorePatch({
        previewUrl: normalized,
        proxyUrl: data?.proxyUrl ?? normalized,
        iframeRevision: store.iframeRevision + 1,
      });
    },
    [],
  );

  const openProjectMenu = async () => {
    const nextOpen = !projectMenuOpen;
    setProjectMenuOpen(nextOpen);
    if (!nextOpen) return;
    const res = await extensionServerFetch(
      `/projects?workspaceRoot=${encodeURIComponent(effectiveWorkspaceRoot ?? "")}`,
    ).catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json().catch(() => null)) as {
      projects?: ReadonlyArray<DiscoveredProject>;
    } | null;
    if (Array.isArray(data?.projects)) {
      setProjects(data.projects);
    }
  };

  const switchProjectRoot = (nextRoot: string) => {
    const trimmed = nextRoot.trim();
    if (!trimmed) return;
    setProjectMenuOpen(false);
    startedRootRef.current = trimmed;
    setDesignStorePatch({
      activeWorkspaceRoot: trimmed,
      previewUrl: null,
      proxyUrl: null,
      layers: [],
      selected: null,
      checkIssues: null,
    });
    void startActiveProject(trimmed);
  };

  const openPlayground = useCallback(async () => {
    setProjectMenuOpen(false);
    setDesignStorePatch({
      activeWorkspaceRoot: null,
      serverStatus: "running",
      serverError: null,
      layers: [],
      selected: null,
      checkIssues: null,
    });
    const res = await extensionServerFetch("/preview/playground", {
      method: "POST",
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as {
      readonly url?: string;
      readonly proxyUrl?: string;
    } | null;
    if (!data?.proxyUrl) return;
    setUrlInput("playground://liveui-demo");
    setDesignStorePatch({
      previewUrl: data.url ?? "playground://liveui-demo",
      proxyUrl: data.proxyUrl,
      iframeRevision: store.iframeRevision + 1,
    });
  }, []);

  useEffect(() => {
    const handoff = sdk.workspace.consumeHandoff<{
      readonly url?: string | undefined;
      readonly workspaceRoot?: string | undefined;
    }>("design");
    if (handoff?.url) {
      void attachPreviewUrl(handoff.url, handoff.workspaceRoot);
      return;
    }
    if (handoff?.workspaceRoot && !isScratchWorkspaceRoot(handoff.workspaceRoot)) {
      startedRootRef.current = handoff.workspaceRoot;
      void startActiveProject(handoff.workspaceRoot);
      return;
    }
    if (safeScopeRoot && !safeActiveRoot && startedRootRef.current !== safeScopeRoot) {
      startedRootRef.current = safeScopeRoot;
      void startActiveProject(safeScopeRoot);
      return;
    }
    if (!safeScopeRoot && !safeActiveRoot && !store.proxyUrl && !store.previewUrl) {
      void openPlayground();
    }
  }, [attachPreviewUrl, openPlayground, safeActiveRoot, safeScopeRoot, sdk, startActiveProject]);

  useEffect(() => {
    if (state.serverStatus !== "starting" || !effectiveWorkspaceRoot) return;
    const timer = window.setInterval(() => {
      void extensionServerFetch(
        `/preview/status?workspaceRoot=${encodeURIComponent(effectiveWorkspaceRoot)}`,
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((snap: PreviewServerStatus | null) => {
          if (!snap) return;
          setDesignStorePatch({
            serverStatus: snap.status,
            serverError: snap.error,
            ...(snap.url ? { previewUrl: snap.url } : {}),
            ...(snap.proxyUrl
              ? {
                  proxyUrl: snap.proxyUrl,
                  ...(snap.proxyUrl !== store.proxyUrl
                    ? { iframeRevision: store.iframeRevision + 1 }
                    : {}),
                }
              : {}),
          });
          if (snap.url) setUrlInput(snap.url);
        })
        .catch(() => undefined);
    }, 900);
    return () => window.clearInterval(timer);
  }, [effectiveWorkspaceRoot, state.serverStatus]);

  const handleOpenUrl = async () => {
    await attachPreviewUrl(urlInput);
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

    if (selected.selector) {
      postToPreviewIframe({
        type: "liveui:apply-dom",
        selector: selected.selector,
        ...(state.applyToSimilar ? { applyToSimilar: true } : {}),
        ...(payload.css ? { css: payload.css } : {}),
        ...(typeof payload.text === "string" ? { text: payload.text } : {}),
        ...(payload.reorder ? { reorder: payload.reorder } : {}),
      });
    }

    if (!effectiveWorkspaceRoot || !selected.source) {
      setDesignStorePatch({
        saveError:
          "Live preview updated. This element has no source-map tag — use 'Apply with AI' below to save it to code.",
      });
      return;
    }

    const res = await extensionServerFetch("/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        workspaceRoot: effectiveWorkspaceRoot,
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
        workspaceRoot: effectiveWorkspaceRoot,
        previewUrl: state.previewUrl,
        selected: state.selected,
      },
    });
  };

  const frameWidth =
    state.viewport === "mobile" ? "390px" : state.viewport === "tablet" ? "820px" : "100%";
  const isPlayground = state.previewUrl === "playground://liveui-demo";
  const projectLabel = isPlayground ? "Playground" : projectNameFromRoot(effectiveWorkspaceRoot);
  const iframeSrc = state.proxyUrl ?? state.previewUrl;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 pl-3 pr-56">
        <div className="relative flex min-w-0 flex-1 items-center gap-1.5">
          <Button
            size="xs"
            variant={layersOpen ? "secondary" : "ghost"}
            onClick={() => setLayersOpen((open) => !open)}
            title={layersOpen ? "Hide layers panel" : "Show layers panel"}
          >
            Layers
          </Button>
          <button
            type="button"
            onClick={() => void openProjectMenu()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            title="Switch project or open Playground"
          >
            <span
              className={`size-1.5 rounded-full ${
                state.serverStatus === "running" || state.previewUrl
                  ? "bg-emerald-500"
                  : state.serverStatus === "starting"
                    ? "bg-amber-400"
                    : "bg-muted-foreground/50"
              }`}
            />
            <span className="max-w-32 truncate">{projectLabel}</span>
            <span className="text-[10px] text-muted-foreground">▾</span>
          </button>

          {projectMenuOpen ? (
            <div className="absolute top-9 left-0 z-50 w-72 rounded-lg border border-border bg-popover p-2 text-xs shadow-lg">
              <div className="mb-1.5 px-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Safe Demo Canvas
              </div>
              <button
                type="button"
                onClick={() => void openPlayground()}
                className={`mb-2 flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${
                  isPlayground ? "bg-primary/15 font-medium text-foreground" : "hover:bg-accent"
                }`}
              >
                <span className="truncate">Built-in Playground</span>
                <span className="shrink-0 text-[10px] text-muted-foreground">demo</span>
              </button>
              <div className="mb-1.5 border-t border-border/60 px-1.5 pt-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Switch Project
              </div>
              <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto">
                {projects.map((proj) => {
                  const isCurrent = proj.path === effectiveWorkspaceRoot;
                  return (
                    <button
                      key={proj.path}
                      type="button"
                      onClick={() => switchProjectRoot(proj.path)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${
                        isCurrent ? "bg-primary/15 font-medium text-foreground" : "hover:bg-accent"
                      }`}
                    >
                      <span className="truncate">{proj.name}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{proj.kind}</span>
                    </button>
                  );
                })}
                {projects.length === 0 ? (
                  <div className="px-2 py-1.5 text-[11px] text-muted-foreground">
                    No sibling projects detected. Paste a folder path below.
                  </div>
                ) : null}
              </div>
              <form
                className="mt-2 flex items-center gap-1 border-t border-border/60 pt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  switchProjectRoot(customPathInput);
                  setCustomPathInput("");
                }}
              >
                <input
                  type="text"
                  value={customPathInput}
                  onChange={(e) => setCustomPathInput(e.target.value)}
                  placeholder="/path/to/project"
                  className="h-7 min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2 text-[11px] outline-none focus:border-primary"
                />
                <Button size="xs" variant="outline" type="submit">
                  Open
                </Button>
              </form>
            </div>
          ) : null}

          <form
            className="flex min-w-0 max-w-sm flex-1 items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              void handleOpenUrl();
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
                ? "Design mode: click to select, drag blocks to reorder, or use arrows"
                : "Interact mode: browse and click links normally"
            }
          >
            {state.pickActive ? "Design" : "Interact"}
          </Button>
          {iframeSrc ? (
            <Button
              size="xs"
              variant={state.checkIssues ? "secondary" : "ghost"}
              onClick={() => postToPreviewIframe({ type: "liveui:run-checks" })}
              title="Scan page for layout overflow, small tap targets, and broken images"
            >
              Check
            </Button>
          ) : null}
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
          {iframeSrc ? (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setDesignStorePatch({ iframeRevision: store.iframeRevision + 1 })}
              title="Reload live preview frame"
            >
              Reload
            </Button>
          ) : null}
          {effectiveWorkspaceRoot ? (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => void startActiveProject(effectiveWorkspaceRoot)}
            >
              Restart
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {layersOpen ? (
          <div className="flex w-52 shrink-0 flex-col overflow-hidden border-r border-border/60 bg-background/80">
            <DesignSidebarPanel />
          </div>
        ) : null}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/20">
          {state.checkIssues ? (
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/50 bg-background/90 px-3 py-1.5 text-[11px]">
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span className="shrink-0 font-medium text-foreground">
                  {state.checkIssues.length === 0
                    ? `✓ No layout issues found (${state.viewport})`
                    : `${state.checkIssues.length} issue${state.checkIssues.length === 1 ? "" : "s"} (${state.viewport}):`}
                </span>
                {state.checkIssues.map((issue) => (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() =>
                      postToPreviewIframe({
                        type: "liveui:select-selector",
                        selector: issue.selector,
                      })
                    }
                    className="shrink-0 cursor-pointer rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-300 transition-colors hover:bg-amber-500/25"
                    title={issue.message}
                  >
                    {issue.label}: {issue.message}
                  </button>
                ))}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {state.checkIssues.length > 0 ? (
                  <Button
                    size="xs"
                    variant="default"
                    onClick={() =>
                      void sdk.agent.openWithContext({
                        prompt: `Fix these ${state.viewport} layout issues found by LiveUI Page Checks:\n${state
                          .checkIssues!.map((i) => `- ${i.label} (${i.selector}): ${i.message}`)
                          .join("\n")}`,
                        context: {
                          workspaceRoot: effectiveWorkspaceRoot,
                          previewUrl: state.previewUrl,
                        },
                      })
                    }
                  >
                    Fix with AI
                  </Button>
                ) : null}
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => setDesignStorePatch({ checkIssues: null })}
                >
                  ×
                </Button>
              </div>
            </div>
          ) : null}
          {iframeSrc ? (
            <div className="relative flex min-h-0 flex-1 items-stretch justify-center overflow-auto p-3">
              <div
                className="relative h-full overflow-hidden rounded-lg border border-border/70 bg-background shadow-sm transition-[width]"
                style={{ width: frameWidth }}
              >
                <iframe
                  key={`${iframeSrc}::${state.iframeRevision}`}
                  ref={(el) => {
                    iframeRef.current = el;
                    activeIframeWindow = el?.contentWindow ?? null;
                  }}
                  onLoad={() => {
                    activeIframeWindow = iframeRef.current?.contentWindow ?? null;
                    postToPreviewIframe({ type: "liveui:set-mode", pickActive: state.pickActive });
                    postToPreviewIframe({ type: "liveui:get-layers" });
                  }}
                  title="LiveUI Target"
                  src={iframeSrc}
                  className="h-full w-full border-0 bg-white"
                />
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <h1 className="text-base font-semibold text-foreground">
                {state.serverStatus === "starting"
                  ? `Starting ${projectLabel}…`
                  : effectiveWorkspaceRoot
                    ? `Ready to inspect ${projectLabel}`
                    : "Open a project or URL in LiveUI"}
              </h1>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {state.serverError
                  ? state.serverError
                  : state.serverStatus === "no-script"
                    ? "No dev script or index.html found. Enter a running URL above, switch projects, or ask Sandbox AI to set up this project."
                    : "LiveUI automatically starts your active project's dev server so you can inspect elements and edit styles straight into code."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {effectiveWorkspaceRoot ? (
                  <Button
                    size="sm"
                    variant="default"
                    disabled={state.serverStatus === "starting"}
                    onClick={() => void startActiveProject(effectiveWorkspaceRoot)}
                  >
                    {state.serverStatus === "starting" ? "Starting…" : `Start ${projectLabel}`}
                  </Button>
                ) : null}
                <Button size="sm" variant="outline" onClick={() => void openPlayground()}>
                  Try Built-in Playground
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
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

          {state.selected?.breadcrumbNodes && state.selected.breadcrumbNodes.length > 0 ? (
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border/50 bg-background/85 px-3 py-1.5 text-[11px]">
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {state.selected.breadcrumbNodes.map((node, idx) => {
                  const isCurrent = idx === state.selected!.breadcrumbNodes!.length - 1;
                  return (
                    <span key={node.selector} className="flex shrink-0 items-center gap-1">
                      {idx > 0 ? <span className="text-muted-foreground/50">›</span> : null}
                      <button
                        type="button"
                        onMouseEnter={() =>
                          postToPreviewIframe({
                            type: "liveui:hover-selector",
                            selector: node.selector,
                          })
                        }
                        onMouseLeave={() =>
                          postToPreviewIframe({ type: "liveui:hover-selector", selector: null })
                        }
                        onClick={() =>
                          postToPreviewIframe({
                            type: "liveui:select-selector",
                            selector: node.selector,
                          })
                        }
                        className={`cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                          isCurrent
                            ? "bg-primary/15 font-medium text-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                      >
                        {node.label}
                      </button>
                    </span>
                  );
                })}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {state.selected.similarCount && state.selected.similarCount > 1 ? (
                  <Button
                    size="xs"
                    variant={state.applyToSimilar ? "default" : "outline"}
                    onClick={() =>
                      setDesignStorePatch({ applyToSimilar: !state.applyToSimilar })
                    }
                    title="Apply style edits to all matching sibling elements"
                  >
                    {state.applyToSimilar
                      ? `✓ All ${state.selected.similarCount} similar`
                      : `All ${state.selected.similarCount} similar`}
                  </Button>
                ) : null}
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => postToPreviewIframe({ type: "liveui:navigate", direction: "parent" })}
                  title="Select parent container (Esc)"
                >
                  ↑ Parent
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => postToPreviewIframe({ type: "liveui:navigate", direction: "prev" })}
                  title="Select previous sibling (←)"
                >
                  ←
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => postToPreviewIframe({ type: "liveui:navigate", direction: "next" })}
                  title="Select next sibling (→)"
                >
                  →
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => postToPreviewIframe({ type: "liveui:navigate", direction: "child" })}
                  title="Select first child (Cmd+↓)"
                >
                  ↓ Child
                </Button>
              </div>
            </div>
          ) : null}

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
            activeWorkspaceRoot: effectiveWorkspaceRoot,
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
  const state = useDesignWorkspaceStore();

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
            onClick={() => postToPreviewIframe({ type: "liveui:get-layers" })}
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
              const depth = (layer as DesignLayerNode & { readonly depth?: number }).depth ?? 0;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    if (layer.selector) {
                      postToPreviewIframe({
                        type: "liveui:select-selector",
                        selector: layer.selector,
                      });
                    }
                  }}
                  style={{ paddingLeft: `${8 + Math.min(depth, 5) * 10}px` }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-md py-1 pr-2 text-left text-[11px] transition-colors ${
                    isSelected
                      ? "bg-primary/15 font-medium text-foreground"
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

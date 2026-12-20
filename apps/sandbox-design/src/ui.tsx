import "./ui.css";
import type { SandboxExtensionSdk } from "../../../apps/web/src/extensions/extensionRuntime";
import {
  DesignSidebarPanel,
  DesignWorkspaceCanvas,
  getDesignWorkspaceState,
  openDesignArtboard,
  postToPreviewIframe,
  setDesignStorePatch,
} from "./ui/DesignWorkspaceCanvas";
import { extensionServerFetch, setDesignExtensionSdk } from "./ui/hostKit";

function DesignHomeCard({ sdk }: { readonly sdk: SandboxExtensionSdk }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <svg
            aria-hidden="true"
            className="size-4 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
          </svg>
          <span>Design Mode</span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Sketch interactive UI artboards, inspect layers, and edit live apps visually.
        </p>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => sdk.setWorkspaceMode("design")}
          className="inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Open Design
        </button>
      </div>
    </div>
  );
}

const designExtension = {
  id: "sandbox.design",
  activate(sdk: SandboxExtensionSdk) {
    setDesignExtensionSdk(sdk);
    const cleanups: Array<() => void> = [];

    cleanups.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "design",
        label: "LiveUI",
        description: "Figma-style visual editor for live running websites and apps.",
        order: 20,
        render: () => null,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "sidebar",
        id: "design",
        label: "LiveUI Inspector",
        order: 20,
        render: () => <DesignSidebarPanel />,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "design",
        label: "LiveUI",
        order: 20,
        render: () => <DesignWorkspaceCanvas />,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "design-launcher",
        label: "LiveUI",
        description: "Inspect and visually edit your live websites and apps like Figma.",
        order: 20,
        render: () => <DesignHomeCard sdk={sdk} />,
      }),
    );

    cleanups.push(
      sdk.registerMentionSource({
        id: "design-artboards",
        fetchItems: async ({ workspaceRoot }) => {
          const query = new URLSearchParams({
            scope: workspaceRoot ? "project" : "studio",
            ...(workspaceRoot ? { workspaceRoot } : {}),
          });
          const res = await extensionServerFetch(`/assets?${query.toString()}`).catch(() => null);
          if (!res?.ok) return [];
          const data = (await res.json().catch(() => null)) as {
            readonly assets?: ReadonlyArray<{ readonly fileName: string; readonly title: string }>;
          } | null;
          return (data?.assets ?? []).map((asset) => ({
            path: asset.fileName,
            label: asset.title,
            kind: "asset" as const,
          }));
        },
      }),
    );

    cleanups.push(
      sdk.registerArtifactAction({
        id: "open-in-design-mode",
        targets: ["image", "html-render"],
        label: "Edit in Design",
        run: async (artifact) => {
          const resolvedScope = artifact.workspaceRoot ? "project" : "studio";
          if (artifact.target === "image" && (artifact.filePath || artifact.htmlSourcePath)) {
            const resolved = await extensionServerFetch("/artboards/resolve-source", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                scope: resolvedScope,
                ...(artifact.workspaceRoot ? { workspaceRoot: artifact.workspaceRoot } : {}),
                ...(artifact.filePath ? { imagePath: artifact.filePath } : {}),
                ...(artifact.htmlSourcePath ? { htmlSourcePath: artifact.htmlSourcePath } : {}),
                title: artifact.title,
              }),
            })
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null);
            if (resolved?.matched && resolved.artboard) {
              openDesignArtboard(resolved.artboard);
              sdk.workspace.requestMode("design", { artboard: resolved.artboard });
              return;
            }
          }

          const initialHtml = artifact.readHtml ? await artifact.readHtml() : undefined;
          const createRes = await extensionServerFetch("/artboards", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              scope: resolvedScope,
              ...(artifact.workspaceRoot ? { workspaceRoot: artifact.workspaceRoot } : {}),
              preset: "custom",
              title: artifact.title,
              width: artifact.width ?? 1080,
              height: artifact.height ?? 1350,
              ...(initialHtml ? { initialHtml } : {}),
            }),
          });
          const data = createRes.ok ? await createRes.json().catch(() => null) : null;
          if (data?.artboard) {
            openDesignArtboard(data.artboard);
            sdk.workspace.requestMode("design", { artboard: data.artboard });
          }
        },
      }),
    );

    cleanups.push(
      sdk.registerPreviewToolbarAction({
        id: "open-preview-in-design",
        label: "Design",
        run: ({ tabId, url }) => {
          sdk.workspace.requestMode("design", { tabId, url });
        },
      }),
    );

    const actions = (sdk as { actions?: { register: (action: Record<string, unknown>) => () => void } }).actions;
    if (actions?.register) {
      cleanups.push(
        actions.register({
          id: "get-state",
          title: "Get LiveUI State",
          description: "Return active project, preview URL, viewport, selected element, and layer count.",
          run: () => {
            const s = getDesignWorkspaceState();
            return {
              workspaceRoot: s.activeWorkspaceRoot ?? sdk.workspace.getActiveScope().workspaceRoot,
              previewUrl: s.previewUrl,
              viewport: s.viewport,
              mode: s.pickActive ? "design" : "interact",
              layerCount: s.layers.length,
              selected: s.selected
                ? {
                    label: s.selected.label,
                    selector: s.selected.selector,
                    tagName: s.selected.tagName,
                    source: s.selected.source,
                  }
                : null,
            };
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "set-viewport",
          title: "Set LiveUI Viewport",
          description: "Switch LiveUI viewport between desktop, tablet, and mobile.",
          inputSchema: {
            type: "object",
            properties: {
              viewport: { type: "string", enum: ["desktop", "tablet", "mobile"] },
            },
            required: ["viewport"],
          },
          run: (input: unknown) => {
            const vp = (input as { viewport?: string })?.viewport;
            if (vp === "desktop" || vp === "tablet" || vp === "mobile") {
              setDesignStorePatch({ viewport: vp });
              return { ok: true, viewport: vp };
            }
            return { ok: false, error: "Invalid viewport" };
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "set-mode",
          title: "Set LiveUI Mode",
          description: "Switch LiveUI between design (select/reorder) and interact (browse).",
          inputSchema: {
            type: "object",
            properties: {
              mode: { type: "string", enum: ["design", "interact"] },
            },
            required: ["mode"],
          },
          run: (input: unknown) => {
            const mode = (input as { mode?: string })?.mode;
            if (mode === "design" || mode === "interact") {
              const pickActive = mode === "design";
              setDesignStorePatch({ pickActive });
              postToPreviewIframe({ type: "liveui:set-mode", pickActive });
              return { ok: true, mode };
            }
            return { ok: false, error: "Invalid mode" };
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "run-checks",
          title: "Run LiveUI Page Checks",
          description: "Scan the active LiveUI preview for overflow, broken images, and small tap targets.",
          run: () => {
            postToPreviewIframe({ type: "liveui:run-checks" });
            return { ok: true };
          },
        }),
      );
      cleanups.push(
        actions.register({
          id: "select-element",
          title: "Select LiveUI Element",
          description: "Scroll to and select an element inside the LiveUI preview by CSS selector.",
          inputSchema: {
            type: "object",
            properties: {
              selector: { type: "string" },
            },
            required: ["selector"],
          },
          run: (input: unknown) => {
            const selector = (input as { selector?: string })?.selector?.trim();
            if (!selector) return { ok: false, error: "Missing selector" };
            postToPreviewIframe({ type: "liveui:select-selector", selector });
            return { ok: true, selector };
          },
        }),
      );
    }

    let sseUnsubscribe: (() => void) | null = null;
    const syncThreadSse = (threadId: string | null) => {
      sseUnsubscribe?.();
      sseUnsubscribe = null;
      if (!threadId) return;
      sseUnsubscribe = sdk.http.subscribeSse("/events", { threadId }, (event, data) => {
        if (event === "state" && data && typeof data === "object" && "mode" in data) {
          const nextMode = (data as { mode?: string }).mode;
          if (nextMode === "design" || nextMode === "code") {
            sdk.setWorkspaceMode(nextMode);
          }
        }
      });
    };

    syncThreadSse(sdk.workspace.getActiveScope().threadId);
    cleanups.push(sdk.workspace.subscribeScope((next) => syncThreadSse(next.threadId)));

    return () => {
      sseUnsubscribe?.();
      setDesignExtensionSdk(null);
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  },
};

export default designExtension;

import { useEffect, useState } from "react";
import "./ui.css";
import { DesignerStudio } from "./ui/DesignerStudio";
import {
  invokeLiveCanvasAction,
  requestImportImage,
  requestOpenProject,
  setDesignerSdk,
  subscribeProjectsChanged,
  type SandboxDesignerSdk,
} from "./ui/hostKit";

interface SidebarProjectItem {
  readonly id: string;
  readonly title: string;
  readonly width: number;
  readonly height: number;
}

function DesignerSidebarControls(props: { readonly sdk: SandboxDesignerSdk }) {
  const [projects, setProjects] = useState<ReadonlyArray<SidebarProjectItem>>([]);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void props.sdk.http
        ?.fetch("/projects")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { readonly projects?: ReadonlyArray<SidebarProjectItem> } | null) => {
          if (!cancelled && Array.isArray(data?.projects)) {
            setProjects(data.projects);
          }
        })
        .catch(() => undefined);
    };
    load();
    const unsub = subscribeProjectsChanged(load);
    return () => {
      cancelled = true;
      unsub();
    };
  }, [props.sdk]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: "2px 0 4px",
        color: "var(--sidebar-foreground, var(--foreground))",
      }}
    >
      <div style={{ display: "flex", gap: 6 }}>
        <button
          type="button"
          onClick={() => {
            props.sdk.setWorkspaceMode("designer");
            void invokeLiveCanvasAction("new-project", {
              title: "Untitled Canvas",
              width: 1920,
              height: 1080,
            });
          }}
          style={{
            flex: 1,
            height: 26,
            padding: "0 8px",
            borderRadius: 6,
            border: "1px solid var(--sidebar-border, var(--border))",
            background: "var(--sidebar-row-active, var(--accent))",
            color: "var(--sidebar-foreground, var(--foreground))",
            fontSize: 11.5,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          + New Canvas
        </button>
        <button
          type="button"
          onClick={() => props.sdk.setWorkspaceMode("designer")}
          style={{
            height: 26,
            padding: "0 8px",
            borderRadius: 6,
            border: "1px solid var(--sidebar-border, var(--border))",
            background: "transparent",
            color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
            fontSize: 11.5,
            cursor: "pointer",
          }}
        >
          Studio
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "2px 6px",
            fontSize: 10.5,
            fontWeight: 500,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
          }}
        >
          <span>Canvases</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{projects.length}</span>
        </div>
        {projects.length === 0 ? (
          <div
            style={{
              padding: "6px 8px",
              fontSize: 12,
              color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
            }}
          >
            No saved canvases yet.
          </div>
        ) : (
          projects.slice(0, 10).map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                props.sdk.setWorkspaceMode("designer");
                requestOpenProject(project.id);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 6,
                height: 28,
                width: "100%",
                padding: "0 8px",
                borderRadius: 6,
                border: "none",
                background: "transparent",
                color: "var(--sidebar-muted-foreground, var(--muted-foreground))",
                fontSize: 12,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  flex: 1,
                }}
              >
                {project.title || "Untitled"}
              </span>
              <span style={{ fontSize: 10.5, opacity: 0.65, fontVariantNumeric: "tabular-nums" }}>
                {project.width}×{project.height}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

const designerExtension = {
  id: "sandbox.designer",
  activate(sdk: SandboxDesignerSdk) {
    setDesignerSdk(sdk);
    const cleanups: Array<() => void> = [];

    cleanups.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "designer",
        label: "Designer",
        description: "GPU-accelerated photo compositing, layers, masks, adjustments, and graphic studio.",
        order: 25,
        providesSidebar: true,
        render: () => null,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "designer",
        mode: "designer",
        label: "Designer",
        order: 25,
        render: () => <DesignerStudio />,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "sidebar",
        id: "designer",
        label: "Design Studio",
        order: 10,
        render: () => <DesignerSidebarControls sdk={sdk} />,
      }),
    );

    cleanups.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "designer-launcher",
        label: "Designer",
        description: "Photo compositing, layers, masks, adjustments, and PSD studio.",
        order: 25,
        render: () => null,
      }),
    );

    // Sidebar provider: lists saved .comp projects under APPS -> Designer
    if (sdk.registerSidebarProvider) {
      cleanups.push(
        sdk.registerSidebarProvider({
          workspaceModeId: "designer",
          listRecent: async () => {
            const res = await sdk.http?.fetch("/projects").catch(() => null);
            if (!res?.ok) return [];
            const data = (await res.json().catch(() => null)) as {
              readonly projects?: ReadonlyArray<{
                readonly id: string;
                readonly title: string;
                readonly width: number;
                readonly height: number;
                readonly updatedAt?: string;
              }>;
            } | null;
            return (data?.projects ?? []).map((p) => ({
              id: p.id,
              title: p.title,
              subtitle: `${p.width}×${p.height}`,
              ...(p.updatedAt ? { updatedAt: p.updatedAt } : {}),
            }));
          },
          openItem: (projectId: string) => {
            sdk.setWorkspaceMode("designer");
            requestOpenProject(projectId);
          },
          subscribe: subscribeProjectsChanged,
        }),
      );
    }

    // Artifact action: "Edit in Designer" on any chat image
    if (sdk.registerArtifactAction) {
      cleanups.push(
        sdk.registerArtifactAction({
          id: "edit-in-designer",
          label: "Edit in Designer",
          targets: ["image"],
          run: async (input) => {
            const dataUrl = await input.readDataUrl();
            sdk.setWorkspaceMode("designer");
            requestImportImage({ title: input.title || "Imported Image", dataUrl });
          },
        }),
      );
    }

    // AI-native sdk.actions (Compositor MCP-style control over live studio)
    if (sdk.actions?.register) {
      cleanups.push(
        sdk.actions.register({
          id: "open",
          title: "Open Designer",
          description: "Switch Sandbox to the Designer GPU compositing studio.",
          run: () => {
            sdk.setWorkspaceMode("designer");
            return { ok: true, mode: "designer" };
          },
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "list-projects",
          title: "List Designer Projects",
          description: "Return saved Designer (.comp) projects.",
          readOnly: true,
          run: async () => {
            const res = await sdk.http?.fetch("/projects");
            if (!res?.ok) return { ok: false, projects: [] };
            return await res.json();
          },
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "get-project",
          title: "Inspect Active Project",
          description: "Read canvas dimensions, active layer, and full layer stack of the open Designer project.",
          readOnly: true,
          run: (input) => invokeLiveCanvasAction("get-project", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "new-project",
          title: "Create New Canvas",
          description: "Create a new layered Designer (.comp) canvas with title, width, height, and backgroundColor.",
          inputSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              width: { type: "number" },
              height: { type: "number" },
              backgroundColor: { type: "string" },
            },
          },
          run: (input) => {
            sdk.setWorkspaceMode("designer");
            return invokeLiveCanvasAction("new-project", input);
          },
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "add-text",
          title: "Add Text Layer",
          description: "Add a typography layer to the active Designer canvas.",
          inputSchema: {
            type: "object",
            properties: {
              text: { type: "string" },
              fontSize: { type: "number" },
              color: { type: "string" },
              x: { type: "number" },
              y: { type: "number" },
            },
            required: ["text"],
          },
          run: (input) => invokeLiveCanvasAction("add-text", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "add-shape",
          title: "Add Shape Layer",
          description: "Add a vector shape layer (rectangle, rounded-rect, ellipse, polygon, line).",
          inputSchema: {
            type: "object",
            properties: {
              shape: { type: "string" },
              fill: { type: "string" },
              x: { type: "number" },
              y: { type: "number" },
              width: { type: "number" },
              height: { type: "number" },
            },
          },
          run: (input) => invokeLiveCanvasAction("add-shape", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "add-adjustment",
          title: "Add Adjustment Layer",
          description: "Add a live GPU adjustment layer (exposure, hue-saturation, levels, curves, color-balance, black-white, gradient-map, invert).",
          inputSchema: {
            type: "object",
            properties: {
              kind: { type: "string" },
              exposure: { type: "number" },
              contrast: { type: "number" },
              saturation: { type: "number" },
              hue: { type: "number" },
            },
            required: ["kind"],
          },
          run: (input) => invokeLiveCanvasAction("add-adjustment", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "add-filter",
          title: "Add Filter Layer",
          description: "Add a live GPU filter layer (gaussian-blur, motion-blur, sharpen, grain, vignette, bloom, rgb-split).",
          inputSchema: {
            type: "object",
            properties: {
              kind: { type: "string" },
              radius: { type: "number" },
              amount: { type: "number" },
            },
            required: ["kind"],
          },
          run: (input) => invokeLiveCanvasAction("add-filter", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "set-blend-mode",
          title: "Set Layer Blend Mode & Opacity",
          description: "Change the blend mode or opacity of the active or specified layer.",
          inputSchema: {
            type: "object",
            properties: {
              layerId: { type: "string" },
              blendMode: { type: "string" },
              opacity: { type: "number" },
            },
          },
          run: (input) => invokeLiveCanvasAction("set-blend-mode", input),
        }),
      );
      cleanups.push(
        sdk.actions.register({
          id: "export-png",
          title: "Export Composite PNG",
          description: "Render the full-resolution composite canvas as a PNG data URL.",
          readOnly: true,
          inputSchema: {
            type: "object",
            properties: { scale: { type: "number" } },
          },
          run: (input) => invokeLiveCanvasAction("export-png", input),
        }),
      );
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
      setDesignerSdk(null);
    };
  },
};

export default designerExtension;

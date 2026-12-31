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
